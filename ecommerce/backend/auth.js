const r=require('express').Router(),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken'),crypto=require('crypto'),{z}=require('zod'),db=require('./db'),mail=require('./mail');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const prod=process.env.NODE_ENV==='production';
const cookie={httpOnly:true,secure:prod,sameSite:prod?'none':'lax',maxAge:7*864e5};
const auth=(req,res,next)=>{try{req.user=jwt.verify(req.cookies.token,process.env.JWT_SECRET);next()}catch{res.status(401).json({error:'Please log in'})}};
const admin=(req,res,next)=>req.user.role==='admin'?next():res.status(403).json({error:'Admin only'});
async function makeToken(uid,type,mins){const t=crypto.randomBytes(32).toString('hex');await db.query('INSERT INTO auth_tokens(user_id,type,token_hash,expires_at) VALUES($1,$2,$3,now()+$4*interval \'1 minute\')',[uid,type,sha(t),mins]);return t}
async function useToken(t,type){const x=await db.query('DELETE FROM auth_tokens WHERE token_hash=$1 AND type=$2 AND expires_at>now() RETURNING user_id',[sha(t||''),type]);return x.rows[0]?.user_id}
r.post('/register',async(req,res)=>{
 const p=z.object({name:z.string().trim().min(2).max(80),email:z.string().trim().toLowerCase().email(),password:z.string().min(8).max(100)}).safeParse(req.body);
 if(!p.success)return res.status(400).json({error:'Check name, email and an 8+ character password'});
 const {name,email,password}=p.data;
 try{const u=await db.query('INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id',[name,email,await bcrypt.hash(password,12),email===process.env.ADMIN_EMAIL?'admin':'customer']);
  const t=await makeToken(u.rows[0].id,'verify',1440);
  mail(email,'Verify your email',`<p>Hi ${name.replace(/</g,'')}, welcome!</p><p><a href="${process.env.CLIENT_URL}/verify/${t}">Verify your email</a> (valid 24 hours)</p>`);
  if(process.env.ADMIN_EMAIL)mail(process.env.ADMIN_EMAIL,'New customer',`<p>${email} registered.</p>`);
  res.json({message:'Check your inbox to verify your email'})}
 catch(e){res.status(e.code==='23505'?409:500).json({error:e.code==='23505'?'Email already registered':'Server error'})}});
r.post('/verify',async(req,res)=>{const id=await useToken(req.body.token,'verify');if(!id)return res.status(400).json({error:'Link invalid or expired'});await db.query('UPDATE users SET verified=true WHERE id=$1',[id]);res.json({message:'Email verified. You can log in.'})});
r.post('/login',async(req,res)=>{
 const u=(await db.query('SELECT * FROM users WHERE email=lower($1)',[String(req.body.email||'')])).rows[0];
 if(!u||!(await bcrypt.compare(String(req.body.password||''),u.password_hash)))return res.status(401).json({error:'Wrong email or password'});
 if(!u.verified)return res.status(403).json({error:'Verify your email first'});
 if(u.suspended)return res.status(403).json({error:'Account suspended'});
 res.cookie('token',jwt.sign({id:u.id,role:u.role,name:u.name},process.env.JWT_SECRET,{expiresIn:'7d'}),cookie).json({id:u.id,name:u.name,role:u.role})});
r.post('/logout',(req,res)=>res.clearCookie('token',cookie).json({ok:true}));
r.get('/me',auth,(req,res)=>res.json(req.user));
r.post('/forgot',async(req,res)=>{const u=(await db.query('SELECT id FROM users WHERE email=lower($1)',[String(req.body.email||'')])).rows[0];
 if(u){const t=await makeToken(u.id,'reset',30);mail(req.body.email,'Reset your password',`<p><a href="${process.env.CLIENT_URL}/reset/${t}">Reset password</a> (valid 30 minutes)</p>`)}
 res.json({message:'If that email exists, a reset link is on its way'})});
r.post('/reset',async(req,res)=>{if(String(req.body.password||'').length<8)return res.status(400).json({error:'Use 8+ characters'});
 const id=await useToken(req.body.token,'reset');if(!id)return res.status(400).json({error:'Link invalid or expired'});
 const u=(await db.query('UPDATE users SET password_hash=$1 WHERE id=$2 RETURNING email',[await bcrypt.hash(req.body.password,12),id])).rows[0];
 mail(u.email,'Password changed','<p>Your password was just changed. If this was not you, contact us immediately.</p>');res.json({message:'Password updated'})});
module.exports={router:r,auth,admin};
