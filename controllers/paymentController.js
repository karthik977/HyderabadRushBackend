const Razorpay = require('razorpay');
const crypto = require('crypto');
const { getDB } = require('../config/db');
require('dotenv').config();

const getRazorpayInstance = () => {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials are not configured');
  }
  return new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
};

const createOrder = async (req, res) => {
  const { cartItems, deliveryAddress } = req.body;
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty' });
  }
  if (typeof deliveryAddress !== 'string' || !deliveryAddress.trim()) {
    return res.status(400).json({ success: false, message: 'Delivery address is required' });
  }

  try {
    const razorpay = getRazorpayInstance();
    const db = getDB();
    let totalPaise = 0;
    const items = [];

    for (const item of cartItems) {
      const id = Number(item.id);
      const quantity = Number(item.quantity);
      if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(quantity) || quantity <= 0 || quantity > 99) {
        return res.status(400).json({ success: false, message: 'Invalid cart item' });
      }
      const product = await db.get('SELECT id, title, price FROM fooditem WHERE id = ?', [id]);
      if (!product || !Number.isFinite(Number(product.price)) || Number(product.price) <= 0) {
        return res.status(400).json({ success: false, message: 'A cart item is unavailable' });
      }
      const unitPaise = Math.round(Number(product.price) * 100);
      totalPaise += unitPaise * quantity;
      items.push({ id: product.id, title: product.title, quantity, unitPaise });
    }

    if (!Number.isSafeInteger(totalPaise) || totalPaise <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid order amount' });
    }

    const dbOrder = await db.run(
      `INSERT INTO orders (amount, currency, status, address, items, created_at)
       VALUES (?, 'INR', 'PENDING', ?, ?, datetime('now'))`,
      [totalPaise, deliveryAddress.trim(), JSON.stringify(items)]
    );
    let razorpayOrder;
    try {
      razorpayOrder = await razorpay.orders.create({
        amount: totalPaise,
        currency: 'INR',
        receipt: `hr_${dbOrder.lastID}`,
        notes: { local_order_id: String(dbOrder.lastID), address: deliveryAddress.trim().slice(0, 100) }
      });
    } catch (error) {
      await db.run("UPDATE orders SET status = 'FAILED' WHERE id = ?", [dbOrder.lastID]);
      throw error;
    }
    await db.run('UPDATE orders SET razorpay_order_id = ? WHERE id = ?', [razorpayOrder.id, dbOrder.lastID]);

    return res.status(200).json({ success: true, order: razorpayOrder, key_id: process.env.RAZORPAY_KEY_ID });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    return res.status(500).json({ success: false, message: 'Unable to create payment order' });
  }
};

const verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every(value => typeof value === 'string' && value.length > 0)) {
    return res.status(400).json({ success: false, message: 'Missing required payment details' });
  }
  if (!/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
    return res.status(400).json({ success: false, message: 'Invalid payment signature' });
  }

  try {
    const razorpay = getRazorpayInstance();
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest();
    const received = Buffer.from(razorpay_signature, 'hex');
    if (received.length !== expected.length || !crypto.timingSafeEqual(expected, received)) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    const db = getDB();
    const order = await db.get(
      'SELECT amount, currency, status, payment_id FROM orders WHERE razorpay_order_id = ?',
      [razorpay_order_id]
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.status === 'PAID' && order.payment_id === razorpay_payment_id) {
      return res.status(200).json({ success: true, message: 'Payment already verified', paymentId: razorpay_payment_id });
    }
    if (order.status !== 'PENDING') {
      return res.status(409).json({ success: false, message: 'Order is not awaiting payment' });
    }

    let payment = await razorpay.payments.fetch(razorpay_payment_id);
    if (payment.order_id !== razorpay_order_id || payment.amount !== order.amount || payment.currency !== order.currency) {
      return res.status(400).json({ success: false, message: 'Payment does not match this order' });
    }
    if (payment.status === 'authorized') {
      payment = await razorpay.payments.capture(razorpay_payment_id, order.amount, order.currency);
    }
    if (payment.status !== 'captured') {
      return res.status(402).json({ success: false, message: 'Payment has not been captured' });
    }

    const result = await db.run(
      `UPDATE orders SET status = 'PAID', payment_id = ?
       WHERE razorpay_order_id = ? AND status = 'PENDING'`,
      [razorpay_payment_id, razorpay_order_id]
    );
    if (result.changes !== 1) {
      const current = await db.get('SELECT status, payment_id FROM orders WHERE razorpay_order_id = ?', [razorpay_order_id]);
      if (current && current.status === 'PAID' && current.payment_id === razorpay_payment_id) {
        return res.status(200).json({ success: true, message: 'Payment already verified', paymentId: razorpay_payment_id });
      }
      return res.status(409).json({ success: false, message: 'Order status changed during payment verification' });
    }
    return res.status(200).json({ success: true, message: 'Payment successfully verified and order placed', paymentId: razorpay_payment_id });
  } catch (error) {
    console.error('Payment verification error:', error);
    return res.status(500).json({ success: false, message: 'Error processing payment verification' });
  }
};

module.exports = { createOrder, verifyPayment };
