const test = require('node:test');
const assert = require('node:assert/strict');
const { open } = require('sqlite');
const sqlite3 = require('sqlite3');
const database = require('./db');
const { seedCatalog } = require('./seedCatalog');

async function createCatalogDb() {
  const db = await open({ filename: ':memory:', driver: sqlite3.Database });
  await db.exec(`
    CREATE TABLE foods (
      id INTEGER PRIMARY KEY, dish_name TEXT, dish_decription TEXT, dish_url TEXT, rating TEXT
    );
    CREATE TABLE restaurant (
      id INTEGER PRIMARY KEY, place_name TEXT, place_description TEXT, place_url TEXT,
      restaurant_rating TEXT, latitude REAL, longitude REAL
    );
    CREATE TABLE fooditem (
      id INTEGER PRIMARY KEY, fooditemimage1 TEXT, fooditemimage2 TEXT, fooditemimage3 TEXT,
      fooditemimage4 TEXT, title TEXT, description TEXT, price INTEGER, cr TEXT,
      latitude REAL, longitude REAL, rating TEXT
    );
    CREATE TABLE dineout (
      id INTEGER PRIMARY KEY, fooditemimage1 TEXT, fooditemimage2 TEXT, fooditemimage3 TEXT,
      fooditemimage4 TEXT, title TEXT, description TEXT, price INTEGER, cr TEXT
    );
    CREATE TABLE user (username TEXT, latitude REAL, longitude REAL, address TEXT);
  `);
  return db;
}

test('seeds central Hyderabad locations and returns nearby food and venues', async () => {
  const db = await createCatalogDb();
  database.getDB = () => db;
  await seedCatalog(db);
  await db.run(
    'INSERT INTO user (username, latitude, longitude, address) VALUES (?, ?, ?, ?)',
    ['central-user', 17.3614, 78.4743, 'Charminar Circle, Hyderabad']
  );
  const { getNearbyRecommendations } = require('../services/recommendations');
  const recommendations = await getNearbyRecommendations('central-user');

  assert.ok(recommendations.foods.some(food => food.title === 'Nimrah Irani Chai'));
  assert.ok(recommendations.foods.some(food => food.title === 'Hotel Shadab Chicken Biryani'));
  assert.ok(recommendations.restaurants.some(place => place.name === 'Hotel Shadab'));
  assert.ok(recommendations.restaurants.some(place => place.name === 'Cafe Bahar - Hyderguda'));
  assert.ok(recommendations.foods.every(food => food.distanceKm <= 15));

  await seedCatalog(db);
  assert.equal(await db.get('SELECT COUNT(*) AS count FROM fooditem').then(row => row.count), 10);
  assert.equal(await db.get('SELECT COUNT(*) AS count FROM restaurant').then(row => row.count), 6);
  await db.close();
});

test('reuses a restaurant row paired with a differently named dineout record', async () => {
  const db = await createCatalogDb();
  await db.run(
    `INSERT INTO restaurant
      (id, place_name, place_description, place_url, restaurant_rating, latitude, longitude)
     VALUES (2, ?, '', '', '', NULL, NULL)`,
    ['Hotel Shadab Charminar'],
  );
  await db.run(
    'INSERT INTO dineout (id, title) VALUES (2, ?)',
    ['Hotel Shadab'],
  );

  await seedCatalog(db);

  const shadab = await db.get('SELECT id, place_name, latitude, longitude FROM restaurant WHERE id = 2');
  assert.deepEqual(shadab, {
    id: 2,
    place_name: 'Hotel Shadab Charminar',
    latitude: 17.3687527,
    longitude: 78.4755405,
  });
  assert.equal(await db.get('SELECT COUNT(*) AS count FROM dineout WHERE title = ?', ['Hotel Shadab']).then(row => row.count), 1);

  await seedCatalog(db);
  assert.equal(await db.get('SELECT COUNT(*) AS count FROM restaurant').then(row => row.count), 6);
  await db.close();
});

test('migrates legacy similar-item tables before checkout queries them', async () => {
  const db = await open({ filename: ':memory:', driver: sqlite3.Database });
  try {
    await db.exec(`
      CREATE TABLE similaritems (
        id INTEGER PRIMARY KEY,
        fooditemimage1 TEXT,
        title TEXT,
        description TEXT,
        originalprice TEXT,
        price TEXT
      );
      INSERT INTO similaritems (id, fooditemimage1, title, originalprice, price)
      VALUES (1, 'legacy-image.jpg', 'Legacy item', '50', '35');
    `);

    await database.migrateSimilarItemsSchema(db);
    await database.migrateSimilarItemsSchema(db);

    const item = await db.get(
      'SELECT id, title, price, discountedprice, foodimage FROM similaritems WHERE id = 1'
    );
    assert.deepEqual(item, {
      id: 1,
      title: 'Legacy item',
      price: '35',
      discountedprice: null,
      foodimage: null
    });
    const columns = await db.all('PRAGMA table_info(similaritems)');
    assert.ok(columns.some(column => column.name === 'originalprice'));
    assert.ok(columns.some(column => column.name === 'fooditemimage1'));
  } finally {
    await db.close();
  }
});
