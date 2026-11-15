const express = require('express');
const router = express.Router();
const { createOrder, createCodOrder, verifyPayment } = require('../controllers/paymentController');
const authenticateToken = require('../middleware/authMiddleware');

router.post('/create-order', authenticateToken, createOrder);
router.post('/create-cod-order', authenticateToken, createCodOrder);
router.post('/verify-payment', authenticateToken, verifyPayment);

module.exports = router;