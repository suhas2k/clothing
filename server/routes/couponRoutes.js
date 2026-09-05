const express = require('express');
const router = express.Router();
const { validateCoupon } = require('../controllers/couponController');
const { optionalAuth } = require('../middleware/authMiddleware');
const { cartSession } = require('../middleware/cartMiddleware');

router.use(cartSession);
router.use(optionalAuth);

router.post('/coupons/validate', validateCoupon);

module.exports = router;
