const { getDB } = require('../config/db');

const updateLocation = async (request, response) => {
  const db = getDB();
  const { latitude, longitude, address } = request.body;
  const { username } = request;

  if (latitude === undefined || longitude === undefined) {
    response.status(400);
    return response.send('latitude and longitude are required');
  }

  const updateQuery = `UPDATE user SET latitude = ?, longitude = ?, address = ?, location_updated_at = ? WHERE username = ?;`;
  await db.run(updateQuery, [latitude, longitude, address || null, new Date().toISOString(), username]);

  response.status(200);
  response.send('location updated successfully');
};

const getLocation = async (request, response) => {
  const db = getDB();
  const { username } = request;

  const getLocationQuery = `SELECT latitude, longitude, address, location_updated_at FROM user WHERE username = ?;`;
  const location = await db.get(getLocationQuery, [username]);

  if (!location || location.latitude === null) {
    response.status(404);
    return response.send('no location set yet');
  }

  response.status(200);
  response.send(location);
};

module.exports = { updateLocation, getLocation };