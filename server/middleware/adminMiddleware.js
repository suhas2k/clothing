const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    detail: 'Administrative access required. Access denied.'
  });
};

module.exports = { adminOnly };
