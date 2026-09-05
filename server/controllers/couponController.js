const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');
const { getActiveCart } = require('./cartController');
const { calculateCartTotals } = require('../utils/calculateTotals');

// @desc    Validate promotional coupon against subtotal
// @route   POST /api/promotions/coupons/validate
// @access  Public
const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal: customSubtotal } = req.body;

    if (!code) {
      return res.status(400).json({
        valid: false,
        detail: 'Coupon code is required.'
      });
    }

    let subtotal = Number(customSubtotal) || 0;

    if (subtotal <= 0) {
      const cart = await getActiveCart(req);
      if (cart && cart.items.length > 0) {
        const items = cart.items.map(item => ({
          variant: item.variant,
          quantity: item.quantity
        }));
        const totals = calculateCartTotals(items);
        subtotal = totals.subtotal;
      }
    }

    const coupon = await Coupon.findOne({ code: code.trim().toUpperCase() });
    if (!coupon) {
      return res.status(400).json({
        valid: false,
        detail: `Coupon code '${code}' is invalid or does not exist.`
      });
    }

    const { valid, message } = coupon.isValidFor(subtotal);
    if (!valid) {
      return res.status(400).json({
        valid: false,
        detail: message
      });
    }

    const discountAmount = coupon.calculateDiscount(subtotal);
    const newSubtotal = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

    res.status(200).json({
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
      newSubtotal,
      message: `Coupon '${coupon.code}' applied successfully.`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { validateCoupon };
