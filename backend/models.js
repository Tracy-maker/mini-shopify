const mongoose = require('mongoose');
const { Schema } = mongoose;
const Account = mongoose.model('Merchant', new Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true, select: false }
}, { timestamps: true }));
const Store = mongoose.model('Store', new Schema({
  ownerId: { type: Schema.Types.ObjectId, required: true, index: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  currency: { type: String, required: true },
  published: { type: Boolean, default: false }
}, { timestamps: true }));
const productSchema = new Schema({
  storeId: { type: Schema.Types.ObjectId, required: true, index: true },
  name: { type: String, required: true },
  description: String, category: String,
  sku: { type: String, required: true },
  priceCents: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  imageUrl: String,
  active: { type: Boolean, default: false }
}, { timestamps: true });
productSchema.index({ storeId: 1, sku: 1 }, { unique: true });
module.exports = { Account, Store, Product: mongoose.model('Product', productSchema) };
