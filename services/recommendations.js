const { getDB } = require('../config/db');
const { distanceInKm, isValidCoordinatePair } = require('../utils/geo');

const MAX_DISTANCE_KM = 15;
const MAX_RESULTS = 8;

const rankNearby = (rows, userLocation, ratingColumn) => rows
  .filter(row => isValidCoordinatePair(row.latitude, row.longitude))
  .map(row => {
    const parsedRating = Number.parseFloat(row[ratingColumn]);
    return {
      ...row,
      rating: Number.isFinite(parsedRating) && parsedRating >= 0 && parsedRating <= 5 ? parsedRating : 0,
      distanceKm: distanceInKm(
        userLocation.latitude,
        userLocation.longitude,
        row.latitude,
        row.longitude
      )
    };
  })
  .filter(row => row.distanceKm <= MAX_DISTANCE_KM)
  .sort((first, second) => second.rating - first.rating || first.distanceKm - second.distanceKm)
  .slice(0, MAX_RESULTS)
  .map(({ latitude, longitude, ...row }) => ({
    ...row,
    distanceKm: Math.round(row.distanceKm * 10) / 10
  }));

const getNearbyRecommendations = async username => {
  const db = getDB();
  const location = await db.get(
    'SELECT latitude, longitude, address FROM user WHERE username = ?',
    [username]
  );
  if (!location || !isValidCoordinatePair(location.latitude, location.longitude)) {
    return null;
  }

  const [foodRows, restaurantRows] = await Promise.all([
    db.all(
      `SELECT fooditem.id, fooditem.title, fooditem.description,
              fooditem.fooditemimage1 AS image, fooditem.price,
              COALESCE(fooditem.rating, foods.rating) AS rating,
              fooditem.latitude, fooditem.longitude,
              COALESCE(fooditem.is_sample, 0) AS is_sample
       FROM fooditem
       LEFT JOIN foods ON foods.id = fooditem.id
       WHERE fooditem.latitude IS NOT NULL AND fooditem.longitude IS NOT NULL`
    ),
    db.all(
      `SELECT id, place_name AS name, place_description AS description,
              place_url AS image, restaurant_rating AS rating,
              latitude, longitude, COALESCE(is_sample, 0) AS is_sample
       FROM restaurant
       WHERE latitude IS NOT NULL AND longitude IS NOT NULL`
    )
  ]);

  return {
    location: { address: location.address },
    maxDistanceKm: MAX_DISTANCE_KM,
    foods: rankNearby(foodRows, location, 'rating'),
    restaurants: rankNearby(restaurantRows, location, 'rating')
  };
};

module.exports = { getNearbyRecommendations };
