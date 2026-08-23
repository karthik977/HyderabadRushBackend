const { getDB } = require('../config/db');

const addRestaurant = async (request, response) => {
  const db = getDB();
  const { place_name, place_description, place_url, restaurant_rating } = request.body;

  const insertRestaurantQuery = `INSERT INTO restaurant (place_name, place_description, place_url, restaurant_rating) VALUES (?, ?, ?, ?);`;
  await db.run(insertRestaurantQuery, [place_name, place_description, place_url, restaurant_rating]);
  response.status(201);
  response.send('restaurant rows created successfully');
};

const getRestaurants = async (request, response) => {
  const db = getDB();
  const { sortBy = 'id', order = 'ASC' } = request.query;
  const allowedColumns = ['id', 'place_name', 'restaurant_rating'];
  const allowedOrders = ['ASC', 'DESC'];

  const validColumn = allowedColumns.includes(sortBy) ? sortBy : 'id';
  const validOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : 'ASC';

  const selectQry = `SELECT * FROM restaurant ORDER BY ${validColumn} ${validOrder};`;
  const resp = await db.all(selectQry);
  response.send(resp);
};

module.exports = { addRestaurant, getRestaurants };