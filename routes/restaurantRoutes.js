const express = require('express');
const router = express.Router();
const { addRestaurant, getRestaurants } = require('../controllers/restaurantController');
const authenticateToken = require('../middleware/authMiddleware');

router.post('/restaurant/', addRestaurant);
router.get('/restaurant', authenticateToken, getRestaurants);

module.exports = router;