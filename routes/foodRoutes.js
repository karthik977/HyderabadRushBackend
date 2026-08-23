const express = require('express');
const router = express.Router();
const {
  addFoodItem,
  addDineOut,
  addFood,
  addFoodSnack,
  addSimilarItem,
  getFood,
  getFoodSnack,
  getFoodItem,
  getFoodItemById,
  getDineOut,
  getDineOutById,
  getSimilarItem,
  getSearchSuggestions,
} = require('../controllers/foodController');
const authenticateToken = require('../middleware/authMiddleware');

router.post('/food-item', addFoodItem);
router.post('/dine-out', addDineOut);
router.post('/food/', addFood);
router.post('/foodsnack/', addFoodSnack);
router.post('/similaritems', addSimilarItem);

router.get('/food', authenticateToken, getFood);
router.get('/foodsnack', authenticateToken, getFoodSnack);
router.get('/fooditem', authenticateToken, getFoodItem);
router.get('/fooditem/:id', authenticateToken, getFoodItemById);
router.get('/dineout', authenticateToken, getDineOut);
router.get('/dineout/:id', authenticateToken, getDineOutById);
router.get('/similaritem', authenticateToken, getSimilarItem);
router.get('/search-suggestions', authenticateToken, getSearchSuggestions);

module.exports = router;