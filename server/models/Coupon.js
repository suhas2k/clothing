const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  description: {
    type: String,
    default: ''
  },
  discountType: {
    type: String,
    enum: ['PERCENTAGE', 'FIXED'],
    default: 'PERCENTAGE'
  },
  discountValue: {
    type: Number,
    required: true,
    min: 0
  },
  minOrderAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  maxDiscountAmount: {
    type: Number,
    default: null
  },
  startDate: {
    type: Date,
    default: null
  },
  expiryDate: {
    type: Date,
    default: null
  },
  usageLimit: {
    type: Number,
    default: null
  },
  timesUsed: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  }
}, {
  timestamps: true
});

couponSchema.methods.isValidFor = function (subtotal) {
  if (!this.isActive) {
    return { valid: false, message: 'This promotional code is no longer active.' };
  }

  const now = new Date();
  if (this.startDate && now < this.startDate) {
    return { valid: false, message: 'This promotional code is not yet active.' };
  }
  if (this.expiryDate && now > this.expiryDate) {
    return { valid: false, message: 'This promotional code has expired.' };
  }

  if (this.usageLimit && this.timesUsed >= this.usageLimit) {
    return { valid: false, message: 'This promotional code has reached its maximum redemption limit.' };
  }

  if (subtotal < this.minOrderAmount) {
    return { valid: false, message: `A minimum order of $${this.minOrderAmount.toFixed(2)} is required for this code.` };
  }

  return { valid: true, message: 'Coupon is valid.' };
};

couponSchema.methods.calculateDiscount = function (subtotal) {
  const { valid } = this.isValidFor(subtotal);
  if (!valid || subtotal <= 0) {
    return 0;
  }

  let discount = 0;
  if (this.discountType === 'PERCENTAGE') {
    discount = (subtotal * this.discountValue) / 100;
  } else {
    discount = Math.min(this.discountValue, subtotal);
  }

  if (this.maxDiscountAmount && discount > this.maxDiscountAmount) {
    discount = this.maxDiscountAmount;
  }

  return Number(discount.toFixed(2));
};

const Coupon = mongoose.model('Coupon', couponSchema);
module.exports = Coupon;
