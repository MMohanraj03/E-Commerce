require('dotenv').config();
const express=require('express'),helmet=require('helmet'),cors=require('cors'),cookies=require('cookie-parser'),rate=require('express-rate-limit');
const shop=require('./shop'),{router:authRouter}=require('./auth'),advanced=require('./modules/advanced');
const app=express();app.set('trust proxy',1);
app.use(helmet());app.use(cors({origin:process.env.CLIENT_URL,credentials:true}));
app.post('/api/webhooks/razorpay',express.raw({type:'application/json'}),shop.webhook); // raw body needed for signature
app.use(express.json({limit:'100kb'}));app.use(cookies());
app.use('/api',rate({windowMs:15*60*1e3,limit:300}));
app.use('/api/auth',rate({windowMs:15*60*1e3,limit:30}));
// CSRF defence: cookies are SameSite and every state-changing call must carry a custom header browsers won't send cross-site without CORS approval
app.use((req,res,next)=>['GET','HEAD','OPTIONS'].includes(req.method)||req.get('x-requested-with')==='XMLHttpRequest'?next():res.status(403).json({error:'Blocked'}));
app.use('/api/auth',authRouter);app.use('/api',shop);app.use('/api',advanced);
app.get('/health',(_,res)=>res.send('ok'));
app.use((e,req,res,next)=>{console.error(e);res.status(500).json({error:'Something went wrong'})});
app.listen(process.env.PORT||5000,()=>console.log('API up'));
