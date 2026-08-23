const express = require('express');
const router = express.Router();
const { updateLocation, getLocation } = require('../controllers/userController');
const authenticateToken = require('../middleware/authMiddleware');

router.post('/update-location', authenticateToken, updateLocation);
router.get('/location', authenticateToken, getLocation);

module.exports = router;