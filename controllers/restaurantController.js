const { getDB } = require('../config/db');
const { isValidCoordinatePair } = require('../utils/geo');

const addRestaurant = async (request, response) => {
  const db = getDB();
  const { place_name, place_description, place_url, restaurant_rating, latitude, longitude } = request.body;

  const hasCoordinates = latitude !== undefined || longitude !== undefined;
  if (hasCoordinates && !isValidCoordinatePair(latitude, longitude)) {
    return response.status(400).json({ success: false, message: 'Valid latitude and longitude must be provided together' });
  }

  const insertRestaurantQuery = `INSERT INTO restaurant
    (place_name, place_description, place_url, restaurant_rating, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?);`;
  await db.run(insertRestaurantQuery, [
    place_name, place_description, place_url, restaurant_rating,
    hasCoordinates ? latitude : null,
    hasCoordinates ? longitude : null
  ]);
  response.status(201);
  response.send('restaurant rows created successfully');
};

const setRestaurantLocation = async (request, response) => {
  const { latitude, longitude } = request.body;
  const id = Number(request.params.id);
  if (!Number.isInteger(id) || id <= 0 || !isValidCoordinatePair(latitude, longitude)) {
    return response.status(400).json({ success: false, message: 'A valid restaurant ID, latitude, and longitude are required' });
  }

  const result = await getDB().run(
    'UPDATE restaurant SET latitude = ?, longitude = ? WHERE id = ?',
    [latitude, longitude, id]
  );
  if (result.changes !== 1) {
    return response.status(404).json({ success: false, message: 'Restaurant not found' });
  }
  return response.status(200).json({ success: true, message: 'Restaurant location updated' });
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

module.exports = { addRestaurant, setRestaurantLocation, getRestaurants };