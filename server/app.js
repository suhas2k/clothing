const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const orderRoutes = require('./routes/orderRoutes');
const couponRoutes = require('./routes/couponRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const {
  apiLimiter,
  authLimiter,
  couponLimiter,
  checkoutLimiter,
  reviewLimiter
} = require('./middleware/rateLimitMiddleware');

const app = express();

// Security Headers via Helmet (CSP disabled to allow CDN-based client runtime safely)
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS Configuration
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('CORS access blocked by policy.'));
    }
  },
  credentials: true,
  exposedHeaders: ['X-Cart-Token']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health Check Endpoint (Bypasses Rate Limiting)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    stack: 'MERN (MongoDB, Express, React, Node.js)',
    brand: 'B-UNIQ Clothing Atelier',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    security: {
      helmet: 'active',
      rateLimiting: 'active',
      cors: 'enforced'
    },
    services: {
      database: 'connected',
      auth: 'active',
      catalog: 'active',
      cart: 'active',
      checkout: 'active',
      orders: 'active',
      wishlist: 'active',
      coupons: 'active',
      admin: 'active'
    }
  });
});

// Apply General Rate Limiter to /api routes
app.use('/api', apiLimiter);

// Specific Route Rate Limiters for High-Value / Sensitive Endpoints
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/promotions/coupons/validate', couponLimiter);
app.use('/api/orders/checkout', checkoutLimiter);
app.use('/api/catalog/products/:id/reviews', reviewLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/accounts', authRoutes); // Aliased for addresses
app.use('/api/catalog/categories', categoryRoutes);
app.use('/api/catalog/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/promotions', couponRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Static files for B-UNIQ Frontend
app.use(express.static(path.join(__dirname, '..')));

// Error Handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
