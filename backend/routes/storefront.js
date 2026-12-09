const express = require('express');
const { Store, Product } = require('../models');
const { fail } = require('../domain');
const { run } = require('./auth');
const router=express.Router();
router.get('/:slug',run(async(req,res)=>{
  const store=await Store.findOne({slug:req.params.slug,published:true}).select('name slug currency');
  if(!store) fail('Store is not published or does not exist',404);
  const products=await Product.find({storeId:store._id,active:true}).select('name description category priceCents stock imageUrl').sort({createdAt:-1});
  res.json({store:{name:store.name,slug:store.slug,currency:store.currency},products});
}));
module.exports=router;
