require('dotenv').config();
const express=require('express');
const mongoose=require('mongoose');
const cors=require('cors');
const { Account, Store, Product }=require('./models');
const app=express();
app.disable('x-powered-by');
const allowed=(process.env.MINI_SHOPIFY_ORIGINS || 'http://localhost:5173,http://localhost:5174').split(',').map(x=>x.trim()).filter(Boolean);
app.use(cors({origin:(origin,cb)=>cb(null,!origin||allowed.includes(origin))}));
app.use(express.json({limit:'100kb'}));
app.get('/api/health',(req,res)=>res.json({service:'mini-shopify',database:mongoose.connection.readyState===1?'connected':'disconnected'}));
app.use('/api/auth',require('./routes/auth').router);
app.use('/api/stores',require('./routes/stores'));
app.use('/api/storefront',require('./routes/storefront'));
app.use((req,res)=>res.status(404).json({error:'Not found'}));
app.use((err,req,res,next)=>{
  if(err.code===11000) return res.status(409).json({error:'Email, store URL or SKU already exists'});
  if(err.name==='ValidationError'||err.name==='CastError') return res.status(400).json({error:'Invalid data'});
  const status=err.status>=400&&err.status<500?err.status:500;
  if(status===500) console.error('API error:',err.name);
  res.status(status).json({error:status===500?'Server error':err.message});
});
async function start(){
  const uri=process.env.MINI_SHOPIFY_MONGODB_URI;
  const secret=process.env.MINI_SHOPIFY_JWT_SECRET;
  if(!uri||!secret||secret.length<32) throw new Error('Set MINI_SHOPIFY_MONGODB_URI and a new JWT secret (32+ characters)');
  await mongoose.connect(uri,{dbName:'mini_shopify',serverSelectionTimeoutMS:10000});
  await Promise.all([Account.init(),Store.init(),Product.init()]);
  app.listen(process.env.PORT||4000,()=>console.log('Mini Shopify API started'));
}
if(require.main===module) start().catch(err=>{console.error('Startup failed:',err.message);process.exit(1);});
module.exports=app;
