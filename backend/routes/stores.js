const express = require('express');
const mongoose = require('mongoose');
const { Store, Product } = require('../models');
const { fail, storeInput, productInput, scopedProduct } = require('../domain');
const { merchant, run } = require('./auth');
const router = express.Router();
router.use(merchant);
router.get('/', run(async (req,res) => res.json(await Store.find({ ownerId:req.merchantId }).sort({ createdAt:-1 }))));
router.post('/', run(async (req,res) => res.status(201).json(await Store.create({ ...storeInput(req.body), ownerId:req.merchantId }))));
router.param('storeId',(req,res,next,id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({error:'Store not found'});
  Store.findOne({ _id:id, ownerId:req.merchantId }).then(store => {
    if (!store) return res.status(404).json({error:'Store not found'});
    req.store=store; next();
  }).catch(next);
});
router.patch('/:storeId', run(async (req,res) => {
  if (typeof req.body.published !== 'boolean') fail('Published must be true or false');
  req.store.published=req.body.published;
  await req.store.save(); res.json(req.store);
}));
router.get('/:storeId/products', run(async (req,res) => res.json(await Product.find(scopedProduct(req.store._id)).sort({createdAt:-1}))));
router.post('/:storeId/products', run(async (req,res) => res.status(201).json(await Product.create({ ...productInput(req.body), storeId:req.store._id }))));
router.put('/:storeId/products/:productId', run(async (req,res) => {
  if (!mongoose.isValidObjectId(req.params.productId)) fail('Product not found',404);
  const product=await Product.findOneAndUpdate(scopedProduct(req.store._id,req.params.productId),productInput(req.body),{new:true,runValidators:true});
  if (!product) fail('Product not found',404);
  res.json(product);
}));
router.delete('/:storeId/products/:productId', run(async (req,res) => {
  if (!mongoose.isValidObjectId(req.params.productId)) fail('Product not found',404);
  const product=await Product.findOneAndUpdate(scopedProduct(req.store._id,req.params.productId),{active:false},{new:true});
  if (!product) fail('Product not found',404);
  res.json(product);
}));
module.exports=router;
