const { getDB } = require('../config/db');
const { isValidCoordinatePair } = require('../utils/geo');

const addFoodItem = async (request, response) => {
  const db = getDB();
  const { fooditemimage1, fooditemimage2, fooditemimage3, fooditemimage4, title, description, price, cr, latitude, longitude, rating } = request.body;
  const hasCoordinates = latitude !== undefined || longitude !== undefined;
  if (hasCoordinates && !isValidCoordinatePair(latitude, longitude)) {
    return response.status(400).json({ success: false, message: 'Valid latitude and longitude must be provided together' });
  }
  if (rating !== undefined && (!Number.isFinite(Number(rating)) || Number(rating) < 0 || Number(rating) > 5)) {
    return response.status(400).json({ success: false, message: 'Rating must be between 0 and 5' });
  }
  const insertQry = `INSERT INTO fooditem
    (fooditemimage1, fooditemimage2, fooditemimage3, fooditemimage4, title, description, price, cr, latitude, longitude, rating)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
  await db.run(insertQry, [
    fooditemimage1, fooditemimage2, fooditemimage3, fooditemimage4, title, description, price, cr,
    hasCoordinates ? latitude : null,
    hasCoordinates ? longitude : null,
    rating === undefined ? null : String(rating)
  ]);
  response.send('fooditem inserted successfull!!! order and eat it');
};

const setFoodItemLocation = async (request, response) => {
  const { latitude, longitude } = request.body;
  const id = Number(request.params.id);
  if (!Number.isInteger(id) || id <= 0 || !isValidCoordinatePair(latitude, longitude)) {
    return response.status(400).json({ success: false, message: 'A valid item ID, latitude, and longitude are required' });
  }

  const result = await getDB().run(
    'UPDATE fooditem SET latitude = ?, longitude = ? WHERE id = ?',
    [latitude, longitude, id]
  );
  if (result.changes !== 1) {
    return response.status(404).json({ success: false, message: 'Food item not found' });
  }
  return response.status(200).json({ success: true, message: 'Food item location updated' });
};

const addDineOut = async (request, response) => {
  const db = getDB();
  const { fooditemimage1, fooditemimage2, fooditemimage3, fooditemimage4, title, description, price, cr } = request.body;
  const insertq = `INSERT INTO dineout (fooditemimage1, fooditemimage2, fooditemimage3, fooditemimage4, title, description, price, cr) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`;
  await db.run(insertq, [fooditemimage1, fooditemimage2, fooditemimage3, fooditemimage4, title, description, price, cr]);
  response.send('dineout inserted successfully go and eat');
};

const addFood = async (request, response) => {
  const db = getDB();
  const { dish_name, dish_description, dish_url, rating } = request.body;
  const insertFoodQuery = `INSERT INTO foods (dish_name, dish_description, dish_url, rating) VALUES (?, ?, ?, ?);`;
  await db.run(insertFoodQuery, [dish_name, dish_description, dish_url, rating]);
  response.send('rows inserted successfully');
};

const addFoodSnack = async (request, response) => {
  const db = getDB();
  const { foodsnack, foodsnack_url } = request.body;
  const foodSnackInsertQry = `INSERT INTO popularfood (foodsnack, foodsnack_url) VALUES (?, ?);`;
  await db.run(foodSnackInsertQry, [foodsnack, foodsnack_url]);
  response.send('foodsnack inserted successfully');
};

const addSimilarItem = async (request, response) => {
  const db = getDB();
  const { foodimage, title, description, price, discountedprice } = request.body;
  const similaritemQuery = `INSERT INTO similaritems (foodimage, title, description, price, discountedprice) VALUES (?, ?, ?, ?, ?);`;
  await db.run(similaritemQuery, [foodimage, title, description, price, discountedprice]);
  response.send('similaritem inserted successfully');
};

const getFood = async (request, response) => {
  const db = getDB();
  const { sortBy = 'id', order = 'ASC' } = request.query;
  const allowedColumns = ['id', 'dish_name', 'rating'];
  const allowedOrders = ['ASC', 'DESC'];

  const validColumn = allowedColumns.includes(sortBy) ? sortBy : 'id';
  const validOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : 'ASC';

  const selectQuery = `SELECT * FROM foods ORDER BY ${validColumn} ${validOrder};`;
  const resp = await db.all(selectQuery);
  response.send(resp);
};

const getFoodSnack = async (request, response) => {
  const db = getDB();
  const selectQry = 'SELECT * FROM popularfood;';
  const resp = await db.all(selectQry);
  response.send(resp);
};

const getFoodItem = async (request, response) => {
  const db = getDB();
  const { sortBy = 'id', order = 'ASC' } = request.query;
  const allowedColumns = ['id', 'title', 'price'];
  const allowedOrders = ['ASC', 'DESC'];

  const validColumn = allowedColumns.includes(sortBy) ? sortBy : 'id';
  const validOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : 'ASC';

  const selectQuery = `SELECT * FROM fooditem ORDER BY ${validColumn} ${validOrder};`;
  const resp = await db.all(selectQuery);
  response.send(resp);
};

const getFoodItemById = async (request, response) => {
  const db = getDB();
  const { id } = request.params;
  const getFoodQuery = `SELECT * FROM fooditem WHERE id = ?;`;
  const getfooditem = await db.get(getFoodQuery, [id]);
  response.status(200);
  response.send(getfooditem);
};

const getDineOut = async (request, response) => {
  const db = getDB();
  const { sortBy = 'id', order = 'ASC' } = request.query;
  const allowedColumns = ['id', 'title', 'price'];
  const allowedOrders = ['ASC', 'DESC'];

  const validColumn = allowedColumns.includes(sortBy) ? sortBy : 'id';
  const validOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : 'ASC';

  const getDineOutItems = `SELECT * FROM dineout ORDER BY ${validColumn} ${validOrder};`;
  const resp = await db.all(getDineOutItems);
  response.send(resp);
};

const getDineOutById = async (request, response) => {
  const db = getDB();
  const { id } = request.params;
  const getDineOutQuery = `SELECT dineout.*, restaurant.restaurant_rating
    FROM dineout
    LEFT JOIN restaurant ON restaurant.id = dineout.id
    WHERE dineout.id = ?;`;
  const getData = await db.get(getDineOutQuery, [id]);
  response.status(200);
  response.send(getData);
};

const getSimilarItem = async (request, response) => {
  const db = getDB();
  const getitems = `SELECT * FROM similaritems;`;
  const getitem = await db.all(getitems);
  response.send(getitem);
};

const getSearchSuggestions = async (request, response) => {
  const db = getDB();
  const { search = '' } = request.query;

  if (search.trim() === '') {
    return response.status(200).json({ foodItems: [], dineOut: [], similarItems: [] });
  }

  const searchPattern = `%${search}%`;

  try {
    const foodItemsPromise = db.all(`SELECT id, title FROM fooditem WHERE title LIKE ? LIMIT 5`, [searchPattern]);
    const dineOutPromise = db.all(`SELECT id, title FROM dineout WHERE title LIKE ? LIMIT 5`, [searchPattern]);
    const similarItemsPromise = db.all(`SELECT id, title FROM similaritems WHERE title LIKE ? LIMIT 5`, [searchPattern]);

    const [foodItems, dineOut, similarItems] = await Promise.all([
      foodItemsPromise,
      dineOutPromise,
      similarItemsPromise,
    ]);

    response.status(200).json({ foodItems, dineOut, similarItems });
  } catch (error) {
    response.status(500).send({ error: error.message });
  }
};

module.exports = {
  addFoodItem,
  setFoodItemLocation,
  addDineOut,
  addFood,
  addFoodSnack,
  addSimilarItem,
  getFood,
  getFoodSnack,
  getFoodItem,
  getFoodItemById,
  getDineOut,
  getDineOutById,
  getSimilarItem,
  getSearchSuggestions,
};