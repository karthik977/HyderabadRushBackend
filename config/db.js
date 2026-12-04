const path = require('path');
const { open } = require('sqlite');
const sqlite3 = require('sqlite3');
const { seedCatalog } = require('./seedCatalog');

const dbPath = path.join(__dirname, '../food.db');
let db = null;

const initializeDB = async () => {
  try {
    db = await open({ filename: dbPath, driver: sqlite3.Database });
    await db.run(`CREATE TABLE IF NOT EXISTS foods (id INTEGER PRIMARY KEY ,dish_name VARCHAR(250),dish_description TEXT,dish_url TEXT,rating VARCHAR(50));`);
    await db.run(`CREATE TABLE IF NOT EXISTS restaurant (id INTEGER PRIMARY KEY ,place_name VARCHAR(250),place_description TEXT,place_url TEXT,restaurant_rating VARCHAR(50),latitude REAL,longitude REAL);`);
    await db.run(`CREATE TABLE IF NOT EXISTS popularfood (id INTEGER PRIMARY KEY ,foodsnack VARCHAR(250),foodsnack_url TEXT);`);
    await db.run(`CREATE TABLE IF NOT EXISTS user (id TEXT PRIMARY KEY ,username VARCHAR(300),password TEXT,latitude REAL,longitude REAL,address TEXT,location_updated_at TEXT);`);
    await db.run(`CREATE TABLE IF NOT EXISTS fooditem (id INTEGER PRIMARY KEY ,fooditemimage1 TEXT,fooditemimage2 TEXT,fooditemimage3 TEXT,fooditemimage4 TEXT,title VARCHAR(300),description VARCHAR(400),price INTEGER,cr TEXT,latitude REAL,longitude REAL,rating VARCHAR(50));`);
    await db.run(`CREATE TABLE IF NOT EXISTS dineout (id INTEGER PRIMARY KEY ,fooditemimage1 TEXT,fooditemimage2 TEXT,fooditemimage3 TEXT,fooditemimage4 TEXT,title VARCHAR(300),description VARCHAR(400),price INTEGER,cr TEXT);`);
    await db.run(`CREATE TABLE IF NOT EXISTS similaritems (id INTEGER PRIMARY KEY,foodimage TEXT,title VARCHAR(300), description TEXT,price VARCHAR(200),discountedprice VARCHAR(200));`);
    await db.run(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      razorpay_order_id TEXT UNIQUE,
      payment_id TEXT,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL,
      payment_method TEXT,
      status TEXT NOT NULL,
      address TEXT NOT NULL,
      items TEXT NOT NULL,
      created_at TEXT NOT NULL
    );`);
    await ensureColumn(db, 'orders', 'payment_method', 'TEXT');
    await ensureColumn(db, 'restaurant', 'latitude', 'REAL');
    await ensureColumn(db, 'restaurant', 'longitude', 'REAL');
    await ensureColumn(db, 'fooditem', 'latitude', 'REAL');
    await ensureColumn(db, 'fooditem', 'longitude', 'REAL');
    await ensureColumn(db, 'fooditem', 'rating', 'VARCHAR(50)');
    await migrateSimilarItemsSchema(db);
    await seedCatalog(db);
    console.log('Database initialized successfully.');
    return db;
  } catch (e) {
    console.error(`Error Occurred as ${e}`);
    process.exit(1);
  }
};

const ensureColumn = async (database, table, column, definition) => {
  const columns = await database.all(`PRAGMA table_info(${table})`);
  if (!columns.some(existing => existing.name === column)) {
    await database.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
};

const migrateSimilarItemsSchema = async database => {
  await ensureColumn(database, 'similaritems', 'foodimage', 'TEXT');
  await ensureColumn(database, 'similaritems', 'discountedprice', 'TEXT');
};

const getDB = () => db;
module.exports = { initializeDB, getDB, migrateSimilarItemsSchema };
