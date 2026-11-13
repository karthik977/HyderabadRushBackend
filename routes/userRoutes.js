const express = require('express');
const router = express.Router();
const { updateLocation, getLocation } = require('../controllers/userController');
const { getRecommendations } = require('../controllers/recommendationController');
const authenticateToken = require('../middleware/authMiddleware');

router.post('/update-location', authenticateToken, updateLocation);
router.get('/location', authenticateToken, getLocation);
router.get('/recommendations', authenticateToken, getRecommendations);

module.exports = router;