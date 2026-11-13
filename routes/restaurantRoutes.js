const express = require('express');
const router = express.Router();
const { addRestaurant, setRestaurantLocation, getRestaurants } = require('../controllers/restaurantController');
const authenticateToken = require('../middleware/authMiddleware');
const requireAdminKey = require('../middleware/adminMiddleware');

router.post('/restaurant/', requireAdminKey, addRestaurant);
router.patch('/restaurant/:id/location', requireAdminKey, setRestaurantLocation);
router.get('/restaurant', authenticateToken, getRestaurants);

module.exports = router;