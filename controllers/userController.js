const { getDB } = require('../config/db');
const { isValidCoordinatePair } = require('../utils/geo');

const updateLocation = async (request, response) => {
  const db = getDB();
  const { latitude, longitude, address } = request.body;
  const { username } = request;

  if (!isValidCoordinatePair(latitude, longitude)) {
    return response.status(400).json({ success: false, message: 'Valid latitude and longitude are required' });
  }
  if (address !== undefined && address !== null && typeof address !== 'string') {
    return response.status(400).json({ success: false, message: 'Address must be a string' });
  }

  const updateQuery = `UPDATE user SET latitude = ?, longitude = ?, address = ?, location_updated_at = ? WHERE username = ?;`;
  await db.run(updateQuery, [latitude, longitude, address ? address.slice(0, 500) : null, new Date().toISOString(), username]);

  return response.status(200).json({ success: true, message: 'Location updated successfully' });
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