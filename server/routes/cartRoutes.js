const express = require('express');
const router = express.Router();
const {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart
} = require('../controllers/cartController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { cartSession } = require('../middleware/cartMiddleware');

router.use(cartSession);
router.use(optionalAuth);

router.get('/', getCart);
router.post('/items', addCartItem);
router.patch('/items/:id', updateCartItem);
router.delete('/items/:id', removeCartItem);
router.delete('/clear', clearCart);
router.post('/merge', protect, mergeCart);

module.exports = router;
