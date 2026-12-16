const r=require('express').Router(),crypto=require('crypto'),Razorpay=require('razorpay'),{z}=require('zod'),db=require('./db'),mail=require('./mail'),{auth,admin}=require('./auth');
const rzp=process.env.RAZORPAY_KEY_ID?new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET}):null;
const eq=(a,b)=>a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const price=`(price_paise*(100-discount_pct)/100)`;
r.get('/products',async(req,res)=>{const{q='',category,sort='new',page=1}=req.query;
 const order={low:`${price} ASC`,high:`${price} DESC`,new:'created_at DESC'}[sort]||'created_at DESC';
 const x=await db.query(`SELECT p.id,p.name,p.description,${price}::int AS price_paise,p.price_paise AS mrp_paise,p.stock,p.image_url,c.name AS category FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.name ILIKE $1 AND ($2::text IS NULL OR c.name=$2) ORDER BY ${order} LIMIT 12 OFFSET $3`,[`%${q}%`,category||null,(Math.max(1,+page)-1)*12]);res.json(x.rows)});
r.get('/categories',async(_,res)=>res.json((await db.query('SELECT name FROM categories')).rows));
async function markPaid(rzpOrderId,paymentId){
 const o=(await db.query(`UPDATE orders SET status='paid',razorpay_payment_id=$2 WHERE razorpay_order_id=$1 AND status='pending' RETURNING id,user_id,total_paise`,[rzpOrderId,paymentId])).rows[0];
 if(!o)return; // already processed: prevents duplicate handling
 await db.query('UPDATE products p SET stock=GREATEST(stock-i.qty,0) FROM order_items i WHERE i.order_id=$1 AND i.product_id=p.id',[o.id]);
 const u=(await db.query('SELECT email FROM users WHERE id=$1',[o.user_id])).rows[0];
 const it=(await db.query('SELECT name,qty FROM order_items WHERE order_id=$1',[o.id])).rows;
 const html=`<p>Payment received for order #${o.id}.</p><ul>${it.map(i=>`<li>${i.name} × ${i.qty}</li>`).join('')}</ul><p><b>Total: ₹${o.total_paise/100}</b></p>`;
 mail(u.email,`Order #${o.id} confirmed`,html);if(process.env.ADMIN_EMAIL)mail(process.env.ADMIN_EMAIL,`New order #${o.id}`,html)}
r.post('/orders',auth,async(req,res)=>{
 const p=z.object({items:z.array(z.object({productId:z.number().int(),qty:z.number().int().min(1).max(20)})).min(1),address:z.object({name:z.string().min(2),phone:z.string().min(10).max(15),line:z.string().min(5),city:z.string().min(2),pin:z.string().min(5).max(10)})}).safeParse(req.body);
 if(!p.success)return res.status(400).json({error:'Please complete all delivery details'});
 const ids=p.data.items.map(i=>i.productId);
 const rows=(await db.query(`SELECT id,name,${price}::int AS price,stock FROM products WHERE id=ANY($1)`,[ids])).rows;
 let total=0;const lines=[];
 for(const i of p.data.items){const pr=rows.find(x=>x.id===i.productId);if(!pr||pr.stock<i.qty)return res.status(400).json({error:`${pr?.name||'An item'} is out of stock`});total+=pr.price*i.qty;lines.push([pr,i.qty])}
 const ro=await rzp.orders.create({amount:total,currency:'INR',receipt:`u${req.user.id}-${Date.now()}`});
 const o=(await db.query('INSERT INTO orders(user_id,total_paise,address,razorpay_order_id) VALUES($1,$2,$3,$4) RETURNING id',[req.user.id,total,p.data.address,ro.id])).rows[0];
 for(const[pr,q]of lines)await db.query('INSERT INTO order_items(order_id,product_id,name,qty,price_paise) VALUES($1,$2,$3,$4,$5)',[o.id,pr.id,pr.name,q,pr.price]);
 res.json({orderId:o.id,razorpayOrderId:ro.id,amount:total,keyId:process.env.RAZORPAY_KEY_ID})});
r.post('/orders/verify',auth,async(req,res)=>{const{razorpay_order_id:o,razorpay_payment_id:p,razorpay_signature:s}=req.body;
 const exp=crypto.createHmac('sha256',process.env.RAZORPAY_KEY_SECRET).update(`${o}|${p}`).digest('hex');
 if(!o||!p||!s||!eq(exp,s))return res.status(400).json({error:'Payment verification failed'});
 const own=await db.query('SELECT 1 FROM orders WHERE razorpay_order_id=$1 AND user_id=$2',[o,req.user.id]);
 if(!own.rowCount)return res.status(404).json({error:'Order not found'});
 await markPaid(o,p);res.json({ok:true})});
r.get('/orders',auth,async(req,res)=>res.json((await db.query(`SELECT o.id,o.status,o.total_paise,o.created_at,(SELECT json_agg(json_build_object('name',name,'qty',qty)) FROM order_items WHERE order_id=o.id) items FROM orders o WHERE user_id=$1 ORDER BY id DESC`,[req.user.id])).rows));
// Razorpay webhook (raw body, mounted in app.js)
r.webhook=async(req,res)=>{const sig=req.get('x-razorpay-signature')||'';
 const exp=crypto.createHmac('sha256',process.env.RAZORPAY_WEBHOOK_SECRET).update(req.body).digest('hex');
 if(!eq(exp,sig))return res.sendStatus(400);
 const ev=JSON.parse(req.body),pay=ev.payload?.payment?.entity;
 if(ev.event==='payment.captured'||ev.event==='order.paid')await markPaid(pay.order_id,pay.id);
 if(ev.event==='payment.failed'){const o=(await db.query(`UPDATE orders SET status='failed' WHERE razorpay_order_id=$1 AND status='pending' RETURNING user_id,id`,[pay.order_id])).rows[0];
  if(o){const u=(await db.query('SELECT email FROM users WHERE id=$1',[o.user_id])).rows[0];mail(u.email,`Payment failed for order #${o.id}`,'<p>Your payment did not go through. You can try again from checkout.</p>')}}
 res.sendStatus(200)};
// Admin
const COUPONS={WELCOME10:10,TEA20:20,FESTIVE15:15};
r.post('/coupons/validate',(req,res)=>{const code=String(req.body?.code||'').trim().toUpperCase();
 if(!COUPONS[code])return res.status(404).json({error:'Invalid or expired coupon code'});
 res.json({code,discount_pct:COUPONS[code]})});
r.get('/admin/stats',auth,admin,async(_,res)=>res.json((await db.query(`SELECT (SELECT COALESCE(SUM(total_paise),0) FROM orders WHERE status IN('paid','shipped','delivered'))revenue,(SELECT count(*) FROM orders)orders,(SELECT count(*) FROM users WHERE role='customer')customers,(SELECT count(*) FROM products)products`)).rows[0]));
r.get('/admin/products',auth,admin,async(_,res)=>res.json((await db.query('SELECT p.*,c.name category FROM products p LEFT JOIN categories c ON c.id=p.category_id ORDER BY p.id DESC')).rows));
r.delete('/admin/products/:id',auth,admin,async(req,res)=>{await db.query('DELETE FROM products WHERE id=$1',[req.params.id]);res.json({ok:true})});
r.delete('/admin/categories/:id',auth,admin,async(req,res)=>{await db.query('DELETE FROM categories WHERE id=$1',[req.params.id]);res.json({ok:true})});
r.post('/admin/products',auth,admin,async(req,res)=>{const p=z.object({name:z.string().min(2),description:z.string().optional(),price_paise:z.number().int().positive(),stock:z.number().int().min(0),discount_pct:z.number().int().min(0).max(90).default(0),category_id:z.number().int().optional(),image_url:z.string().url().optional().or(z.literal(''))}).safeParse(req.body);
 if(!p.success)return res.status(400).json({error:'Invalid product'});const d=p.data;
 res.json((await db.query('INSERT INTO products(name,description,price_paise,stock,discount_pct,category_id,image_url) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',[d.name,d.description,d.price_paise,d.stock,d.discount_pct,d.category_id,d.image_url])).rows[0])});
r.patch('/admin/products/:id',auth,admin,async(req,res)=>{const p=z.object({price_paise:z.number().int().positive(),discount_pct:z.number().int().min(0).max(90).default(0),stock:z.number().int().min(0)}).safeParse(req.body);
 if(!p.success)return res.status(400).json({error:'Invalid price or stock'});const d=p.data;
 const prod=(await db.query('UPDATE products SET price_paise=$1,discount_pct=$2,stock=$3 WHERE id=$4 RETURNING *',[d.price_paise,d.discount_pct,d.stock,req.params.id])).rows[0];
 if(!prod)return res.status(404).json({error:'Product not found'});res.json(prod)});
r.post('/admin/categories',auth,admin,async(req,res)=>{const p=z.object({name:z.string().min(2).max(50)}).safeParse(req.body);
 if(!p.success)return res.status(400).json({error:'Invalid collection name'});
 res.json((await db.query('INSERT INTO categories(name) VALUES($1) ON CONFLICT(name) DO UPDATE SET name=EXCLUDED.name RETURNING *',[p.data.name.trim()])).rows[0])});
r.get('/admin/users',auth,admin,async(_,res)=>res.json((await db.query('SELECT id,name,email,role,admin_grade,verified,suspended,created_at FROM users ORDER BY id DESC')).rows));
r.patch('/admin/users/:id',auth,admin,async(req,res)=>{const p=z.object({role:z.enum(['customer','worker','admin']),admin_grade:z.enum(['main','senior','fresher']).nullable().optional(),suspended:z.boolean()}).safeParse(req.body);
 if(!p.success)return res.status(400).json({error:'Invalid profile update'});
 const actorGrade=req.user.email==='ogprimegod@gmail.com'?'main':(req.user.admin_grade||'fresher');
 if(actorGrade==='fresher'&&p.data.role!=='customer')return res.status(403).json({error:'Fresher admins can only manage customers'});
 if(actorGrade==='senior'&&p.data.role==='admin'&&p.data.admin_grade!=='fresher')return res.status(403).json({error:'Senior admins can only manage fresher admins, workers, and customers'});
 const grade=p.data.role==='admin'?(p.data.admin_grade||'fresher'):null;
 const u=(await db.query('UPDATE users SET role=$1,admin_grade=$2,suspended=$3 WHERE id=$4 RETURNING id,name,email,role,admin_grade,suspended',[p.data.role,grade,p.data.suspended,req.params.id])).rows[0];
 if(!u)return res.status(404).json({error:'User not found'});res.json(u)});
r.patch('/admin/orders/:id',auth,admin,async(req,res)=>{const s=req.body.status;if(!['shipped','delivered'].includes(s))return res.status(400).json({error:'Bad status'});
 const o=(await db.query(`UPDATE orders SET status=$1 WHERE id=$2 AND status IN('paid','shipped') RETURNING id,user_id`,[s,req.params.id])).rows[0];if(!o)return res.status(404).json({error:'Order not found or unpaid'});
 const u=(await db.query('SELECT email FROM users WHERE id=$1',[o.user_id])).rows[0];mail(u.email,`Order #${o.id} ${s}`,`<p>Your order is now <b>${s}</b>.</p>`);res.json({ok:true})});
r.post('/admin/orders/:id/refund',auth,admin,async(req,res)=>{const o=(await db.query(`SELECT * FROM orders WHERE id=$1 AND razorpay_payment_id IS NOT NULL AND status<>'refunded'`,[req.params.id])).rows[0];if(!o)return res.status(404).json({error:'Nothing to refund'});
 await rzp.payments.refund(o.razorpay_payment_id,{amount:o.total_paise});await db.query(`UPDATE orders SET status='refunded' WHERE id=$1`,[o.id]);
 const u=(await db.query('SELECT email FROM users WHERE id=$1',[o.user_id])).rows[0];mail(u.email,`Refund for order #${o.id}`,`<p>₹${o.total_paise/100} is being refunded to your original payment method.</p>`);res.json({ok:true})});
module.exports=r;
