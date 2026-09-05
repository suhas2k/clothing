const { randomUUID } = require('crypto');

const cartSession = (req, res, next) => {
  let cartToken = req.headers['x-cart-token'] || req.query.cartToken || req.body?.cartToken;
  if (!cartToken) {
    cartToken = randomUUID();
  }
  req.cartToken = cartToken;
  res.setHeader('X-Cart-Token', cartToken);
  next();
};

module.exports = { cartSession };
