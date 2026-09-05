const express = require('express');
const router = express.Router();
const {
  getAdminOverview,
  getAdminOrders,
  updateOrderStatus,
  updateVariantStock,
  createAdminCoupon
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.use(protect);
router.use(adminOnly);

router.get('/overview', getAdminOverview);
router.get('/orders', getAdminOrders);
router.patch('/orders/:id/status', updateOrderStatus);
router.put('/variants/:id/stock', updateVariantStock);
router.post('/coupons', createAdminCoupon);

module.exports = router;
