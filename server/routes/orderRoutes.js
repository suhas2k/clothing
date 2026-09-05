const express = require('express');
const router = express.Router();
const {
  checkout,
  getOrders,
  getOrderByNumber,
  trackOrder,
  mockPayment
} = require('../controllers/orderController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { cartSession } = require('../middleware/cartMiddleware');

router.post('/checkout', cartSession, optionalAuth, checkout);
router.get('/', protect, getOrders);
router.get('/track/:query', trackOrder);
router.get('/:orderNumber', optionalAuth, getOrderByNumber);
router.post('/:orderNumber/mock-pay', mockPayment);

module.exports = router;
