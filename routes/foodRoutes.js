const express = require('express');
const router = express.Router();
const {
  addFoodItem,
  setFoodItemLocation,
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
const requireAdminKey = require('../middleware/adminMiddleware');

router.post('/food-item', requireAdminKey, addFoodItem);
router.patch('/food-item/:id/location', requireAdminKey, setFoodItemLocation);
router.post('/dine-out', requireAdminKey, addDineOut);
router.post('/food/', requireAdminKey, addFood);
router.post('/foodsnack/', requireAdminKey, addFoodSnack);
router.post('/similaritems', requireAdminKey, addSimilarItem);

router.get('/food', authenticateToken, getFood);
router.get('/foodsnack', authenticateToken, getFoodSnack);
router.get('/fooditem', authenticateToken, getFoodItem);
router.get('/fooditem/:id', authenticateToken, getFoodItemById);
router.get('/dineout', authenticateToken, getDineOut);
router.get('/dineout/:id', authenticateToken, getDineOutById);
router.get('/similaritem', authenticateToken, getSimilarItem);
router.get('/search-suggestions', authenticateToken, getSearchSuggestions);

module.exports = router;