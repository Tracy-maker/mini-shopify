const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Account } = require('../models');
const { fail, string } = require('../domain');
const router = express.Router();
const run = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const tokenFor = account => jwt.sign({ sub: String(account._id) }, process.env.MINI_SHOPIFY_JWT_SECRET, { expiresIn: '2h', issuer: 'mini-shopify', algorithm: 'HS256' });
function credentials(body) {
  const email = string(body.email, 'email', 254).toLowerCase();
  const password = body.password;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 10 || Buffer.byteLength(password) > 72) fail('Enter a valid email and a password of at least 10 characters (max 72 bytes)');
  return { email, password };
}
router.post('/register', run(async (req,res) => {
  const { email,password } = credentials(req.body);
  const account = await Account.create({ email, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: tokenFor(account) });
}));
router.post('/login', run(async (req,res) => {
  const { email,password } = credentials(req.body);
  const account = await Account.findOne({ email }).select('+passwordHash');
  if (!account || !(await bcrypt.compare(password,account.passwordHash))) fail('Invalid email or password',401);
  res.json({ token: tokenFor(account) });
}));
function merchant(req,res,next) {
  try {
    const token = req.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];
    const claims = jwt.verify(token,process.env.MINI_SHOPIFY_JWT_SECRET,{ issuer:'mini-shopify', algorithms:['HS256'] });
    if (typeof claims.sub !== 'string' || !/^[a-f0-9]{24}$/i.test(claims.sub)) throw new Error('Invalid subject');
    req.merchantId=claims.sub;
  } catch { return res.status(401).json({ error:'Sign in again' }); }
  next();
}
module.exports = { router, merchant, run };
