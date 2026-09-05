const jwt = require('jsonwebtoken');

const generateToken = (userId, role = 'customer') => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET || 'buniq_luxury_atelier_jwt_secret_key_2026_uncompromised',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

module.exports = generateToken;
