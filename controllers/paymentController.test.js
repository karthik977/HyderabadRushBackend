const test = require('node:test');
const assert = require('node:assert/strict');
const { open } = require('sqlite');
const sqlite3 = require('sqlite3');
const database = require('../config/db');
const Razorpay = require('razorpay');

let mockDatabase;
database.getDB = () => mockDatabase;

const { createOrder, createCodOrder } = require('./paymentController');

const createResponse = () => ({
  statusCode: null,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  }
});

test('creates an online order with a server-priced cart and Razorpay order', async () => {
  const statements = [];
  const originalAddResources = Razorpay.prototype.addResources;
  const previousKeyId = process.env.RAZORPAY_KEY_ID;
  const previousKeySecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = 'rzp_test_example';
  process.env.RAZORPAY_KEY_SECRET = 'test-secret';
  Razorpay.prototype.addResources = function () {
    this.orders = {
      async create(order) {
        assert.equal(order.amount, 3500);
        assert.equal(order.currency, 'INR');
        return { id: 'order_test_123', amount: order.amount, currency: order.currency };
      }
    };
  };
  mockDatabase = {
    async get() {
      return { id: 8, title: 'Chicken Biryani', price: 35 };
    },
    async run(sql, params) {
      statements.push({ sql, params });
      return { lastID: 42, changes: 1 };
    }
  };
  const response = createResponse();

  try {
    await createOrder({
      body: {
        cartItems: [{ id: 8, catalogType: 'fooditem', quantity: 1 }],
        deliveryAddress: 'Charminar, Hyderabad'
      }
    }, response);
  } finally {
    Razorpay.prototype.addResources = originalAddResources;
    if (previousKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = previousKeyId;
    if (previousKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = previousKeySecret;
  }

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.order.id, 'order_test_123');
  assert.equal(response.body.orderDetails.amount, 35);
  assert.match(statements[0].sql, /'PENDING'/);
  assert.match(statements[1].sql, /razorpay_order_id = \? WHERE id = \?/);
});

test('returns a safe actionable response when Razorpay rejects its credentials', async () => {
  const originalAddResources = Razorpay.prototype.addResources;
  const previousKeyId = process.env.RAZORPAY_KEY_ID;
  const previousKeySecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = 'rzp_test_example';
  process.env.RAZORPAY_KEY_SECRET = 'test-secret';
  let markedFailed = false;
  Razorpay.prototype.addResources = function () {
    this.orders = {
      async create() {
        const error = new Error('Authentication failed');
        error.statusCode = 401;
        throw error;
      }
    };
  };
  mockDatabase = {
    async get() {
      return { id: 8, title: 'Chicken Biryani', price: 35 };
    },
    async run(sql) {
      if (sql.includes("SET status = 'FAILED'")) markedFailed = true;
      return { lastID: 43 };
    }
  };
  const response = createResponse();

  try {
    await createOrder({
      body: {
        cartItems: [{ id: 8, catalogType: 'fooditem', quantity: 1 }],
        deliveryAddress: 'Charminar, Hyderabad'
      }
    }, response);
  } finally {
    Razorpay.prototype.addResources = originalAddResources;
    if (previousKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = previousKeyId;
    if (previousKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = previousKeySecret;
  }

  assert.equal(response.statusCode, 502);
  assert.equal(response.body.message, 'The payment gateway rejected its configured credentials. Please contact support or choose cash on delivery.');
  assert.equal(markedFailed, true);
});

test('includes the underlying error in non-production order failures', async () => {
  const originalAddResources = Razorpay.prototype.addResources;
  const previousKeyId = process.env.RAZORPAY_KEY_ID;
  const previousKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.RAZORPAY_KEY_ID = 'rzp_test_example';
  process.env.RAZORPAY_KEY_SECRET = 'test-secret';
  process.env.NODE_ENV = 'development';
  Razorpay.prototype.addResources = function () {
    this.orders = {
      async create() {
        throw new Error('Payment provider network unavailable');
      }
    };
  };
  mockDatabase = {
    async get() {
      return { id: 8, title: 'Chicken Biryani', price: 35 };
    },
    async run() {
      return { lastID: 44 };
    }
  };
  const response = createResponse();

  try {
    await createOrder({
      body: {
        cartItems: [{ id: 8, catalogType: 'fooditem', quantity: 1 }],
        deliveryAddress: 'Charminar, Hyderabad'
      }
    }, response);
  } finally {
    Razorpay.prototype.addResources = originalAddResources;
    if (previousKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = previousKeyId;
    if (previousKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = previousKeySecret;
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  }

  assert.equal(response.statusCode, 500);
  assert.equal(response.body.message, 'Unable to create payment order. Please try again.');
  assert.equal(response.body.details, 'Payment provider network unavailable');
});

test('creates a COD order using database prices and returns order details', async () => {
  const statements = [];
  mockDatabase = {
    async get() {
      return { id: 8, title: 'Chicken Biryani', price: 250 };
    },
    async run(sql, params) {
      statements.push({ sql, params });
      return { lastID: 42 };
    }
  };
  const response = createResponse();

  await createCodOrder({
    body: {
      cartItems: [{ id: 8, title: 'Tampered title', price: 1, quantity: 2 }],
      deliveryAddress: 'Charminar, Hyderabad'
    }
  }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.orderDetails.id, 42);
  assert.equal(response.body.orderDetails.amount, 500);
  assert.equal(response.body.orderDetails.paymentMethod, 'COD');
  assert.deepEqual(response.body.orderDetails.items, [
    { id: 8, catalogType: 'fooditem', title: 'Chicken Biryani', quantity: 2, unitPrice: 250 }
  ]);
  assert.match(statements[0].sql, /'COD_PENDING'/);
  assert.equal(statements[0].params[0], 50000);
});

test('rejects empty COD carts without creating an order', async () => {
  let inserted = false;
  mockDatabase = {
    async get() {
      throw new Error('No products should be queried');
    },
    async run() {
      inserted = true;
    }
  };
  const response = createResponse();

  await createCodOrder({ body: { cartItems: [], deliveryAddress: 'Charminar' } }, response);

  assert.equal(response.statusCode, 400);
  assert.deepEqual(response.body, { success: false, message: 'Cart is empty' });
  assert.equal(inserted, false);
});

test('creates COD orders for similar-item catalog entries', async () => {
  const statements = [];
  mockDatabase = {
    async get(sql) {
      if (sql.includes('FROM fooditem')) return null;
      return { id: 55, title: 'Dosa', price: '60', originalprice: '80' };
    },
    async run(sql, params) {
      statements.push({ sql, params });
      return { lastID: 43 };
    }
  };
  const response = createResponse();

  await createCodOrder({
    body: {
      cartItems: [{ id: 55, price: '1', quantity: 1 }],
      deliveryAddress: 'Madhapur, Hyderabad'
    }
  }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.orderDetails.amount, 60);
  assert.equal(response.body.orderDetails.items[0].unitPrice, 60);
  assert.equal(statements[0].params[0], 6000);
});

test('uses the selected catalog when product IDs overlap', async () => {
  const queries = [];
  mockDatabase = {
    async get(sql) {
      queries.push(sql);
      if (sql.includes('FROM similaritems')) {
        return { id: 8, title: 'Dosa', price: '80', discountedprice: '60' };
      }
      return { id: 8, title: 'Chicken Biryani', price: 250 };
    },
    async run(sql, params) {
      assert.match(sql, /'COD_PENDING'/);
      assert.equal(params[0], 6000);
      return { lastID: 44 };
    }
  };
  const response = createResponse();

  await createCodOrder({
    body: {
      cartItems: [{ id: 8, catalogType: 'similaritems', title: 'Dosa', price: 1, quantity: 1 }],
      deliveryAddress: 'Madhapur, Hyderabad'
    }
  }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(queries.length, 1);
  assert.match(queries[0], /FROM similaritems/);
  assert.equal(response.body.orderDetails.items[0].title, 'Dosa');
  assert.equal(response.body.orderDetails.items[0].unitPrice, 60);
});

test('recognizes legacy similar-item carts by their title when IDs overlap', async () => {
  mockDatabase = {
    async get(sql) {
      if (sql.includes('FROM fooditem')) {
        return { id: 8, title: 'Chicken Biryani', price: 250 };
      }
      return { id: 8, title: 'Dosa', price: '80', discountedprice: '60' };
    },
    async run(sql, params) {
      assert.equal(params[0], 6000);
      return { lastID: 45 };
    }
  };
  const response = createResponse();

  await createCodOrder({
    body: {
      cartItems: [{ id: 8, title: 'Dosa', price: 1, quantity: 1 }],
      deliveryAddress: 'Madhapur, Hyderabad'
    }
  }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.orderDetails.items[0].title, 'Dosa');
  assert.equal(response.body.orderDetails.items[0].unitPrice, 60);
});

test('creates dineout bookings at the server-defined booking price', async () => {
  const statements = [];
  mockDatabase = {
    async get(sql) {
      assert.match(sql, /FROM dineout/);
      return { id: 8, title: 'Hyderabad Restaurant' };
    },
    async run(sql, params) {
      statements.push({ sql, params });
      return { lastID: 46 };
    }
  };
  const response = createResponse();

  await createCodOrder({
    body: {
      cartItems: [{
        id: 8,
        catalogType: 'dineout',
        title: 'Hyderabad Restaurant',
        price: 1,
        quantity: 2
      }],
      deliveryAddress: 'Madhapur, Hyderabad'
    }
  }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.orderDetails.amount, 200);
  assert.equal(response.body.orderDetails.items[0].unitPrice, 100);
  assert.equal(statements[0].params[0], 20000);
});

test('writes a COD order with the initialized SQLite orders schema', async () => {
  const db = await open({ filename: ':memory:', driver: sqlite3.Database });
  try {
    await db.exec(`
      CREATE TABLE fooditem (id INTEGER PRIMARY KEY, title TEXT, price INTEGER);
      CREATE TABLE similaritems (id INTEGER PRIMARY KEY, title TEXT, price TEXT, discountedprice TEXT);
      CREATE TABLE dineout (id INTEGER PRIMARY KEY, title TEXT);
      CREATE TABLE orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        razorpay_order_id TEXT UNIQUE,
        payment_id TEXT,
        amount INTEGER NOT NULL,
        currency TEXT NOT NULL,
        status TEXT NOT NULL,
        address TEXT NOT NULL,
        items TEXT NOT NULL,
        created_at TEXT NOT NULL,
        payment_method TEXT
      );
    `);
    await db.run('INSERT INTO fooditem (id, title, price) VALUES (8, ?, 250)', ['Chicken Biryani']);
    mockDatabase = db;
    const response = createResponse();

    await createCodOrder({
      body: {
        cartItems: [{ id: 8, catalogType: 'fooditem', quantity: 1 }],
        deliveryAddress: 'Madhapur, Hyderabad'
      }
    }, response);

    assert.equal(response.statusCode, 201);
    const savedOrder = await db.get('SELECT payment_method, status, amount FROM orders WHERE id = ?', [
      response.body.orderDetails.id
    ]);
    assert.deepEqual(savedOrder, { payment_method: 'COD', status: 'COD_PENDING', amount: 25000 });
  } finally {
    mockDatabase = null;
    await db.close();
  }
});
