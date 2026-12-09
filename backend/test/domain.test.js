const test=require('node:test');
const assert=require('node:assert/strict');
const {storeInput,productInput,scopedProduct}=require('../domain');
const sample={name:'Cotton shirt',sku:'shirt-1',priceCents:2999,stock:4,active:true};
test('store URL and currency are validated',()=>{
  assert.equal(storeInput({name:'Fashion',slug:'Fashion-Store'}).slug,'fashion-store');
  assert.throws(()=>storeInput({name:'Fashion',slug:'../other'}));
  assert.throws(()=>storeInput({name:'Fashion',slug:'fashion',currency:'BAD'}));
});
test('generic products validate price and inventory',()=>{
  assert.equal(productInput(sample).sku,'SHIRT-1');
  assert.throws(()=>productInput({...sample,stock:-1}));
  assert.throws(()=>productInput({...sample,priceCents:0.5}));
  assert.throws(()=>productInput({...sample,imageUrl:'javascript:alert(1)'}));
});
test('product input does not accept a caller-supplied storeId',()=>{
  assert.equal(productInput({...sample,storeId:'other'}).storeId,undefined);
  assert.deepEqual(scopedProduct('store-a','product-b'),{storeId:'store-a',_id:'product-b'});
});
