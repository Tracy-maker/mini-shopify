const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
function string(value, label, max = 120, required = true) {
  if (typeof value !== 'string') { if (!required && value == null) return ''; fail(label + ' is required'); }
  const result = value.trim();
  if ((required && !result) || result.length > max) fail('Invalid ' + label);
  return result;
}
function integer(value, label, max) {
  if (!Number.isSafeInteger(value) || value < 0 || value > max) fail('Invalid ' + label);
  return value;
}
function storeInput(body) {
  const name = string(body.name, 'store name');
  const slug = string(body.slug, 'store URL', 60).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail('Use lowercase letters, numbers and hyphens for the store URL');
  const currency = body.currency || 'AUD';
  if (!['AUD','USD','CNY','NZD','GBP','EUR'].includes(currency)) fail('Unsupported currency');
  return { name, slug, currency };
}
function productInput(body) {
  const imageUrl = string(body.imageUrl, 'image URL', 1000, false);
  if (imageUrl) {
    let url; try { url = new URL(imageUrl); } catch { fail('Invalid image URL'); }
    if (url.protocol !== 'https:' || url.username || url.password) fail('Use an HTTPS image URL');
  }
  return {
    name: string(body.name, 'product name'),
    description: string(body.description, 'description', 3000, false),
    category: string(body.category, 'category', 80, false),
    sku: string(body.sku, 'SKU', 80).toUpperCase(),
    priceCents: integer(body.priceCents, 'price in cents', 100000000),
    stock: integer(body.stock, 'stock quantity', 1000000),
    imageUrl,
    active: body.active === true
  };
}
function scopedProduct(storeId, productId) {
  return { storeId, ...(productId ? { _id: productId } : {}) };
}
module.exports = { fail, string, storeInput, productInput, scopedProduct };
