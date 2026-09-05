const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const ProductVariant = require('../models/ProductVariant');
const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

jest.setTimeout(60000);

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('B-UNIQ Luxury MERN API Complete Test Suite', () => {
  let authToken;
  let adminToken;
  let testUserId;
  let testCategoryId;
  let testProductId;
  let testVariantId;
  let guestCartToken;

  // 1. Health Check
  test('GET /api/health returns healthy system status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.brand).toContain('B-UNIQ');
  });

  // 2. Authentication & Profile
  test('POST /api/auth/register creates user and returns JWT token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'atelier_shopper',
      email: 'shopper@buniq.com',
      password: 'LuxuryPassword2026!',
      firstName: 'Manikanta',
      lastName: 'Customer',
      phone: '+14155551234'
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.tokens.access).toBeDefined();
    authToken = res.body.tokens.access;
    testUserId = res.body.user.id;
  });

  test('POST /api/auth/register rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'another_shopper',
      email: 'shopper@buniq.com',
      password: 'Password123!'
    });
    expect(res.statusCode).toBe(400);
  });

  test('POST /api/auth/login authenticates with valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'shopper@buniq.com',
      password: 'LuxuryPassword2026!'
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.tokens.access).toBeDefined();
  });

  test('POST /api/auth/login fails with invalid password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'shopper@buniq.com',
      password: 'WrongPassword!'
    });
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/auth/profile returns authenticated user profile', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.user.username).toBe('atelier_shopper');
  });

  test('PATCH /api/auth/profile updates profile details', async () => {
    const res = await request(app)
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ firstName: 'Manikanta Updated', phone: '+14159998888' });
    expect(res.statusCode).toBe(200);
    expect(res.body.user.firstName).toBe('Manikanta Updated');
  });

  // Admin User Setup
  test('Create Admin user and login', async () => {
    const admin = await User.create({
      username: 'admin_user',
      email: 'admin@buniq.com',
      password: 'AdminPassword2026!',
      role: 'admin'
    });
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@buniq.com',
      password: 'AdminPassword2026!'
    });
    expect(res.statusCode).toBe(200);
    adminToken = res.body.tokens.access;
  });

  // 3. Address Management
  test('POST /api/accounts/addresses creates customer address', async () => {
    const res = await request(app)
      .post('/api/accounts/addresses')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        fullName: 'Manikanta Customer',
        streetAddress: '14 Fashion Atelier Promenade',
        apartment: 'Suite 400',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94107',
        country: 'United States',
        isDefaultShipping: true
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.address.city).toBe('San Francisco');
  });

  // 4. Catalog & Products Setup
  test('Setup categories, products, and variants', async () => {
    const cat = await Category.create({
      slug: 'outerwear',
      name: 'Tailored Outerwear',
      itemCount: 14,
      displayOrder: 1
    });
    testCategoryId = cat._id;

    const prod = await Product.create({
      productId: 'prod-01',
      name: 'Structured Double-Breasted Wool Coat',
      slug: 'structured-double-breasted-wool-coat',
      subtitle: 'Atelier Tailored Virgin Wool Overcoat',
      category: cat._id,
      gender: 'unisex',
      price: 480,
      originalPrice: 580,
      discountBadge: '-17%',
      rating: 5.0,
      reviewCount: 1,
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      isActive: true,
      images: [{ url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6', isPrimary: true }],
      description: 'Handcrafted virgin wool overcoat.',
      silhouette: 'Oversized tailored fit',
      materials: ['100% Virgin Wool'],
      origin: 'Florence, Italy'
    });
    testProductId = prod._id;

    const variant = await ProductVariant.create({
      product: prod._id,
      sku: 'PROD-01-OBSI-L',
      colorName: 'Obsidian Black',
      colorHex: '#0B0B0B',
      size: 'L',
      stockQuantity: 5,
      isActive: true
    });
    testVariantId = variant._id;

    await Coupon.create({
      code: 'BUNIQVIP',
      description: '15% VIP Discount',
      discountType: 'PERCENTAGE',
      discountValue: 15,
      minOrderAmount: 100,
      isActive: true
    });
  });

  test('GET /api/catalog/categories returns category list', async () => {
    const res = await request(app).get('/api/catalog/categories');
    expect(res.statusCode).toBe(200);
    expect(res.body.categories.length).toBeGreaterThan(0);
  });

  test('GET /api/catalog/products returns products with variants and filters', async () => {
    const res = await request(app).get('/api/catalog/products?category=outerwear&search=Wool');
    expect(res.statusCode).toBe(200);
    expect(res.body.products.length).toBe(1);
    expect(res.body.products[0].id).toBe('prod-01');
    expect(res.body.products[0].variants.length).toBe(1);
    expect(res.body.products[0].inStock).toBe(true);
  });

  test('GET /api/catalog/products/:idOrSlug retrieves by slug or productId', async () => {
    const res = await request(app).get('/api/catalog/products/structured-double-breasted-wool-coat');
    expect(res.statusCode).toBe(200);
    expect(res.body.product.name).toBe('Structured Double-Breasted Wool Coat');
  });

  // 5. Cart Operations
  test('POST /api/cart/items adds item to guest bag with calculated totals', async () => {
    const res = await request(app)
      .post('/api/cart/items')
      .send({
        variantId: testVariantId,
        quantity: 2
      });
    expect(res.statusCode).toBe(200);
    expect(res.body.cart.totalItems).toBe(2);
    expect(res.body.cart.subtotal).toBe(960);
    guestCartToken = res.body.cart.cartToken;
  });

  test('POST /api/cart/items rejects adding quantity exceeding available stock', async () => {
    const res = await request(app)
      .post('/api/cart/items')
      .set('X-Cart-Token', guestCartToken)
      .send({
        variantId: testVariantId,
        quantity: 10 // stock is only 5
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.detail).toContain('exceeds available stock');
  });

  test('PATCH /api/cart/items/:id updates line item quantity', async () => {
    const cartRes = await request(app)
      .get('/api/cart')
      .set('X-Cart-Token', guestCartToken);
    const itemId = cartRes.body.cart.items[0].id;

    const res = await request(app)
      .patch(`/api/cart/items/${itemId}`)
      .set('X-Cart-Token', guestCartToken)
      .send({ quantity: 3 });

    expect(res.statusCode).toBe(200);
    expect(res.body.cart.totalItems).toBe(3);
    expect(res.body.cart.subtotal).toBe(1440);
  });

  test('POST /api/cart/merge merges guest bag into authenticated customer bag', async () => {
    const res = await request(app)
      .post('/api/cart/merge')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ cartToken: guestCartToken });

    expect(res.statusCode).toBe(200);
    expect(res.body.cart.totalItems).toBe(3);
  });

  // 6. Wishlist Operations
  test('POST /api/wishlist/toggle toggles product in customer wishlist', async () => {
    const res1 = await request(app)
      .post('/api/wishlist/toggle')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ productId: 'prod-01' });
    expect(res1.statusCode).toBe(200);
    expect(res1.body.inWishlist).toBe(true);

    const getRes = await request(app)
      .get('/api/wishlist')
      .set('Authorization', `Bearer ${authToken}`);
    expect(getRes.statusCode).toBe(200);
    expect(getRes.body.wishlist.length).toBe(1);
  });

  // 7. Coupon Validation
  test('POST /api/promotions/coupons/validate calculates 15% discount for BUNIQVIP', async () => {
    const res = await request(app)
      .post('/api/promotions/coupons/validate')
      .send({ code: 'BUNIQVIP', subtotal: 1000 });
    expect(res.statusCode).toBe(200);
    expect(res.body.valid).toBe(true);
    expect(res.body.discountAmount).toBe(150);
    expect(res.body.newSubtotal).toBe(850);
  });

  test('POST /api/promotions/coupons/validate rejects invalid coupon', async () => {
    const res = await request(app)
      .post('/api/promotions/coupons/validate')
      .send({ code: 'INVALID999', subtotal: 1000 });
    expect(res.statusCode).toBe(400);
    expect(res.body.valid).toBe(false);
  });

  // 8. Atomic Checkout & Inventory Deduction
  test('POST /api/orders/checkout executes atomic checkout with stock decrement and coupon', async () => {
    const res = await request(app)
      .post('/api/orders/checkout')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        shippingName: 'Manikanta Customer',
        shippingStreet: '14 Fashion Atelier Promenade',
        shippingCity: 'San Francisco',
        shippingState: 'CA',
        shippingZip: '94107',
        couponCode: 'BUNIQVIP',
        paymentMethod: 'Credit Card'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.order.orderNumber).toMatch(/^BQ-\d{6}$/);
    expect(res.body.order.items.length).toBe(1);
    expect(res.body.order.discount).toBeGreaterThan(0);
    expect(res.body.order.trackingNumber).toMatch(/^DHL-EX-\d+US$/);

    // Verify Inventory was safely decremented (was 5, bought 3 -> 2 remaining)
    const variant = await ProductVariant.findById(testVariantId);
    expect(variant.stockQuantity).toBe(2);

    // Verify Cart is cleared
    const cartRes = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${authToken}`);
    expect(cartRes.body.cart.totalItems).toBe(0);
  });

  // 9. Order Tracking & History
  test('GET /api/orders returns customer order history', async () => {
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.orders.length).toBe(1);
  });

  test('GET /api/orders/track/:query tracks shipment milestones', async () => {
    const ordersRes = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${authToken}`);
    const trackingNum = ordersRes.body.orders[0].trackingNumber;

    const res = await request(app).get(`/api/orders/track/${trackingNum}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.trackingNumber).toBe(trackingNum);
    expect(res.body.trackingEvents.length).toBeGreaterThan(0);
  });

  // 10. Reviews & Verified Purchase
  test('POST /api/catalog/products/:id/reviews adds verified purchase review', async () => {
    const res = await request(app)
      .post('/api/catalog/products/prod-01/reviews')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        rating: 5,
        title: 'Supreme Atelier Craftsmanship',
        comment: 'The drape and wool weight are second to none.'
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.review.verified).toBe(true); // User bought this coat!
  });

  // 11. Admin Role Protection & Operations
  test('GET /api/admin/overview blocks unauthorized customer access', async () => {
    const res = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('GET /api/admin/overview allows admin access', async () => {
    const res = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.metrics.totalOrders).toBe(1);
  });

  test('PUT /api/admin/variants/:id/stock updates variant inventory', async () => {
    const res = await request(app)
      .put(`/api/admin/variants/${testVariantId}/stock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ stockQuantity: 20 });
    expect(res.statusCode).toBe(200);
    expect(res.body.variant.stockQuantity).toBe(20);
  });
});
