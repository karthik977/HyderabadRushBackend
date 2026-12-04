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

const prepareOrder = async (db, cartItems, deliveryAddress) => {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return { error: 'Cart is empty' };
  }
  if (typeof deliveryAddress !== 'string' || !deliveryAddress.trim()) {
    return { error: 'Delivery address is required' };
  }

  let totalPaise = 0;
  const items = [];
  for (const item of cartItems) {
    if (!item || typeof item !== 'object') {
      return { error: 'Invalid cart item' };
    }

    const id = Number(item.id);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(quantity) || quantity <= 0 || quantity > 99) {
      return { error: 'Invalid cart item' };
    }

    let product;
    let catalogType = item.catalogType;
    if (catalogType === 'fooditem') {
      product = await db.get('SELECT id, title, price FROM fooditem WHERE id = ?', [id]);
    } else if (catalogType === 'similaritems') {
      product = await db.get('SELECT id, title, price, discountedprice FROM similaritems WHERE id = ?', [id]);
    } else if (catalogType === 'dineout') {
      product = await db.get('SELECT id, title FROM dineout WHERE id = ?', [id]);
    } else if (catalogType === undefined) {
      const foodItem = await db.get('SELECT id, title, price FROM fooditem WHERE id = ?', [id]);
      const similarItem = await db.get('SELECT id, title, price, discountedprice FROM similaritems WHERE id = ?', [id]);
      const dineout = await db.get('SELECT id, title FROM dineout WHERE id = ?', [id]);
      if (foodItem && item.title === foodItem.title) {
        product = foodItem;
        catalogType = 'fooditem';
      } else if (similarItem && item.title === similarItem.title) {
        product = similarItem;
        catalogType = 'similaritems';
      } else if (dineout && item.title === dineout.title) {
        product = dineout;
        catalogType = 'dineout';
      } else if (foodItem) {
        product = foodItem;
        catalogType = 'fooditem';
      } else if (similarItem) {
        product = similarItem;
        catalogType = 'similaritems';
      } else if (dineout) {
        product = dineout;
        catalogType = 'dineout';
      }
    }

    const productPrice = catalogType === 'similaritems'
      ? product?.discountedprice || product?.price
      : catalogType === 'dineout'
        ? 100
      : product?.price;
    if (!product || !product.title || !Number.isFinite(Number(productPrice)) || Number(productPrice) <= 0) {
      return { error: 'A cart item is unavailable' };
    }

    const unitPaise = Math.round(Number(productPrice) * 100);
    totalPaise += unitPaise * quantity;
    items.push({ id: product.id, catalogType, title: product.title, quantity, unitPaise });
  }

  if (!Number.isSafeInteger(totalPaise) || totalPaise <= 0) {
    return { error: 'Invalid order amount' };
  }

  return { totalPaise, items, address: deliveryAddress.trim() };
};

const getOrderDetails = order => ({
  id: order.id,
  amount: order.amount / 100,
  currency: order.currency,
  address: order.address,
  paymentMethod: order.payment_method === 'COD' ? 'COD' : 'ONLINE',
  items: JSON.parse(order.items).map(item => ({
    id: item.id,
    catalogType: item.catalogType,
    title: item.title,
    quantity: item.quantity,
    unitPrice: item.unitPaise / 100
  }))
});

const createOrder = async (req, res) => {
  const { cartItems, deliveryAddress } = req.body;

  try {
    const db = getDB();
    const preparedOrder = await prepareOrder(db, cartItems, deliveryAddress);
    if (preparedOrder.error) {
      return res.status(400).json({ success: false, message: preparedOrder.error });
    }

    const razorpay = getRazorpayInstance();
    const dbOrder = await db.run(
      `INSERT INTO orders (amount, currency, payment_method, status, address, items, created_at)
       VALUES (?, 'INR', 'ONLINE', 'PENDING', ?, ?, datetime('now'))`,
      [preparedOrder.totalPaise, preparedOrder.address, JSON.stringify(preparedOrder.items)]
    );
    let razorpayOrder;
    try {
      razorpayOrder = await razorpay.orders.create({
        amount: preparedOrder.totalPaise,
        currency: 'INR',
        receipt: `hr_${dbOrder.lastID}`,
        notes: { local_order_id: String(dbOrder.lastID), address: preparedOrder.address.slice(0, 100) }
      });
    } catch (error) {
      await db.run("UPDATE orders SET status = 'FAILED' WHERE id = ?", [dbOrder.lastID]);
      throw error;
    }
    await db.run('UPDATE orders SET razorpay_order_id = ? WHERE id = ?', [razorpayOrder.id, dbOrder.lastID]);

    return res.status(200).json({
      success: true,
      order: razorpayOrder,
      key_id: process.env.RAZORPAY_KEY_ID,
      orderDetails: getOrderDetails({
        id: dbOrder.lastID,
        amount: preparedOrder.totalPaise,
        currency: 'INR',
        address: preparedOrder.address,
        payment_method: 'ONLINE',
        items: JSON.stringify(preparedOrder.items)
      })
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    const isGatewayError = Number.isInteger(error.statusCode);
    const message = error.message === 'Razorpay credentials are not configured'
      ? 'Online payment is not configured on the server. Please choose cash on delivery or contact support.'
      : error.statusCode === 401
        ? 'The payment gateway rejected its configured credentials. Please contact support or choose cash on delivery.'
        : isGatewayError
          ? 'The payment gateway could not create your order. Please try again or choose cash on delivery.'
          : 'Unable to create payment order. Please try again.';
    const details = process.env.NODE_ENV === 'production' ? undefined : error.message;
    return res.status(isGatewayError ? 502 : 500).json({
      success: false,
      message,
      ...(details ? { details } : {})
    });
  }
};

const createCodOrder = async (req, res) => {
  const { cartItems, deliveryAddress } = req.body;

  try {
    const db = getDB();
    const preparedOrder = await prepareOrder(db, cartItems, deliveryAddress);
    if (preparedOrder.error) {
      return res.status(400).json({ success: false, message: preparedOrder.error });
    }

    const result = await db.run(
      `INSERT INTO orders (amount, currency, payment_method, status, address, items, created_at)
       VALUES (?, 'INR', 'COD', 'COD_PENDING', ?, ?, datetime('now'))`,
      [preparedOrder.totalPaise, preparedOrder.address, JSON.stringify(preparedOrder.items)]
    );

    return res.status(201).json({
      success: true,
      orderDetails: getOrderDetails({
        id: result.lastID,
        amount: preparedOrder.totalPaise,
        currency: 'INR',
        address: preparedOrder.address,
        payment_method: 'COD',
        items: JSON.stringify(preparedOrder.items)
      })
    });
  } catch (error) {
    console.error('Cash-on-delivery order creation error:', error);
    const message = process.env.NODE_ENV === 'development' && error instanceof Error
      ? error.message
      : 'Unable to place cash-on-delivery order';
    return res.status(500).json({ success: false, message });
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
      'SELECT id, amount, currency, status, payment_id, payment_method, address, items FROM orders WHERE razorpay_order_id = ?',
      [razorpay_order_id]
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.status === 'PAID' && order.payment_id === razorpay_payment_id) {
      return res.status(200).json({
        success: true,
        message: 'Payment already verified',
        paymentId: razorpay_payment_id,
        orderDetails: getOrderDetails(order)
      });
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
      const current = await db.get(
        'SELECT id, amount, currency, status, payment_id, payment_method, address, items FROM orders WHERE razorpay_order_id = ?',
        [razorpay_order_id]
      );
      if (current && current.status === 'PAID' && current.payment_id === razorpay_payment_id) {
        return res.status(200).json({
          success: true,
          message: 'Payment already verified',
          paymentId: razorpay_payment_id,
          orderDetails: getOrderDetails(current)
        });
      }
      return res.status(409).json({ success: false, message: 'Order status changed during payment verification' });
    }
    return res.status(200).json({
      success: true,
      message: 'Payment successfully verified and order placed',
      paymentId: razorpay_payment_id,
      orderDetails: getOrderDetails(order)
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return res.status(500).json({ success: false, message: 'Error processing payment verification' });
  }
};

module.exports = { createOrder, createCodOrder, verifyPayment };
