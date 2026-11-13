const test = require('node:test');
const assert = require('node:assert/strict');
const database = require('../config/db');

test('returns highest-rated nearby options and requires a saved user location', async () => {
  let location = { latitude: 17.385, longitude: 78.486, address: 'Hyderabad' };
  database.getDB = () => ({
    get: async () => location,
    all: async query => query.includes('FROM fooditem')
      ? [
          { id: 1, title: 'Nearby favorite', latitude: 17.39, longitude: 78.49, rating: '4.8' },
          { id: 2, title: 'Far favorite', latitude: 18, longitude: 79, rating: '5.0' },
          { id: 3, title: 'Nearby dish', latitude: 17.4, longitude: 78.5, rating: '4.2' }
        ]
      : [
          { id: 4, name: 'Nearby restaurant', latitude: 17.39, longitude: 78.49, rating: '4.5' }
        ]
  });
  const { getRecommendations } = require('./recommendationController');
  const invoke = async () => {
    const result = { status: 0, body: null };
    const response = {
      status(code) {
        result.status = code;
        return this;
      },
      json(body) {
        result.body = body;
        return this;
      }
    };
    await getRecommendations({ username: 'test-user' }, response);
    return result;
  };

  const result = await invoke();
  assert.equal(result.status, 200);
  assert.deepEqual(result.body.foods.map(food => food.id), [1, 3]);
  assert.equal(result.body.restaurants[0].id, 4);
  assert.equal(result.body.maxDistanceKm, 15);

  location = null;
  const missingLocationResult = await invoke();
  assert.equal(missingLocationResult.status, 404);
  assert.equal(missingLocationResult.body.success, false);
});
