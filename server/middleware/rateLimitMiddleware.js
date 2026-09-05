const rateLimit = require('express-rate-limit');

const createLimiter = (windowMs, max, message) => rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      detail: message || 'Too many requests from this client. Please slow down and try again shortly.'
    });
  }
});

// 1. General API Limiter (200 requests per 15 minutes)
const apiLimiter = createLimiter(
  15 * 60 * 1000,
  200,
  'Too many API requests from this IP. Please try again in 15 minutes.'
);

// 2. Authentication Limiter (25 attempts per 15 minutes)
const authLimiter = createLimiter(
  15 * 60 * 1000,
  25,
  'Too many authentication attempts. For your security, please wait 15 minutes before trying again.'
);

// 3. Coupon Validation Limiter (30 attempts per 15 minutes)
const couponLimiter = createLimiter(
  15 * 60 * 1000,
  30,
  'Too many promotional code lookups. Please wait a moment before trying again.'
);

// 4. Checkout Limiter (25 checkout requests per 15 minutes)
const checkoutLimiter = createLimiter(
  15 * 60 * 1000,
  25,
  'Too many checkout operations detected. Please verify your order and try again shortly.'
);

// 5. Review Submission Limiter (20 reviews per 15 minutes)
const reviewLimiter = createLimiter(
  15 * 60 * 1000,
  20,
  'Too many review submissions. Please wait before submitting another review.'
);

module.exports = {
  apiLimiter,
  authLimiter,
  couponLimiter,
  checkoutLimiter,
  reviewLimiter
};
