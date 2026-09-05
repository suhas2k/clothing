import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config();

const BASE_URL = 'http://localhost:5000/api';

async function debugAudit() {
  console.log('Testing step by step...');

  // 1. Register & Login
  const ts = Date.now();
  const email = `audit_${ts}@buniq.com`;
  const username = `audit_${ts}`;

  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username,
      email,
      password: 'Password123!',
      firstName: 'Audit',
      lastName: 'Tester',
      phone: '+1 555-0199'
    })
  });
  const regData = await regRes.json();
  console.log('Register status:', regRes.status, 'Body:', regData);

  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'Password123!' })
  });
  const loginData = await loginRes.json();
  console.log('Login status:', loginRes.status, 'Body:', loginData);
  const userToken = loginData.token;

  // Check JWT
  const decoded = jwt.decode(userToken);
  console.log('Decoded JWT:', decoded);

  // Profile
  const profRes = await fetch(`${BASE_URL}/auth/profile`, {
    headers: { 'Authorization': `Bearer ${userToken}` }
  });
  const profData = await profRes.json();
  console.log('Profile status:', profRes.status, 'Body:', profData);

  // Wishlist
  const wishAdd = await fetch(`${BASE_URL}/wishlist/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` },
    body: JSON.stringify({ productId: 'prod-01' })
  });
  console.log('Wishlist toggle add:', wishAdd.status, await wishAdd.json());

  // Coupons
  const coupRes = await fetch(`${BASE_URL}/promotions/coupons/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'BUNIQVIP', subtotal: 1000 })
  });
  console.log('Coupon valid:', coupRes.status, await coupRes.json());

  // Cart & Checkout
  const varRes = await fetch(`${BASE_URL}/catalog/products/prod-02/variants`);
  const varData = await varRes.json();
  const vId = varData.variants[0].id;
  console.log('Sample variant for checkout:', vId, 'Stock:', varData.variants[0].stockQuantity);

  const addCart = await fetch(`${BASE_URL}/cart/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` },
    body: JSON.stringify({ variantId: vId, quantity: 1 })
  });
  console.log('Add to cart status:', addCart.status, await addCart.json());

  const checkoutRes = await fetch(`${BASE_URL}/orders/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` },
    body: JSON.stringify({
      shippingName: 'Audit Tester',
      shippingStreet: '742 Evergreen Terrace',
      shippingCity: 'New York',
      shippingState: 'NY',
      shippingZip: '10001',
      shippingCountry: 'United States',
      phone: '+1 555-0199',
      couponCode: 'BUNIQVIP'
    })
  });
  const checkoutData = await checkoutRes.json();
  console.log('Checkout status:', checkoutRes.status, 'Body:', JSON.stringify(checkoutData, null, 2));

  // Orders
  const ordersRes = await fetch(`${BASE_URL}/orders`, {
    headers: { 'Authorization': `Bearer ${userToken}` }
  });
  console.log('Orders history:', ordersRes.status, await ordersRes.json());
}

debugAudit();
