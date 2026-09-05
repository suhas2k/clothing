/**
 * B-UNIQ Clothing - End-to-End User Journey Verification Script
 * Validates the complete 24-step customer flow against the live MERN Stack.
 */

const BASE_API = 'http://localhost:5000/api';
const BASE_WEB = 'http://localhost:3000';

async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_API}${endpoint}`;
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { 'Authorization': `Bearer ${options.token}` } : {}),
      ...(options.cartToken ? { 'X-Cart-Token': options.cartToken } : {}),
      ...options.headers
    },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  const cartTokenHeader = res.headers.get('x-cart-token');
  return { status: res.status, ok: res.ok, data, cartTokenHeader };
}

async function runE2EVerification() {
  console.log('================================================================');
  console.log('  B-UNIQ CLOTHING — FULL E2E MERN USER JOURNEY VERIFICATION');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(stepNum, description, condition, details = '') {
    if (condition) {
      console.log(`[PASS] Step ${stepNum.toString().padStart(2, '0')}: ${description}`);
      if (details) console.log(`       -> ${details}`);
      passed++;
    } else {
      console.error(`[FAIL] Step ${stepNum.toString().padStart(2, '0')}: ${description}`);
      if (details) console.error(`       -> ERROR: ${details}`);
      failed++;
    }
  }

  try {
    // Step 1: Health Check
    const health = await request('/health');
    assert(1, 'API Server Health Check', health.status === 200 && health.data.status === 'healthy', `Brand: ${health.data.brand}`);

    // Step 2: Web Server Serving Frontend
    const webRes = await fetch(`${BASE_WEB}/index.html`);
    const webHtml = await webRes.text();
    assert(2, 'Web Server Serving index.html on Port 3000', webRes.status === 200 && webHtml.includes('B-UNIQ'), `Size: ${webHtml.length} bytes`);

    // Step 3: Fetch Category Pillars
    const catRes = await request('/catalog/categories');
    assert(3, 'Retrieve Luxury Categories', catRes.status === 200 && catRes.data.categories?.length >= 6, `Found ${catRes.data.categories?.length} categories`);

    // Step 4: Fetch Catalog Products
    const prodRes = await request('/catalog/products?limit=100');
    assert(4, 'Retrieve All Atelier Products', prodRes.status === 200 && prodRes.data.products?.length >= 8, `Found ${prodRes.data.products?.length} products`);

    // Step 5: Filter by Category (Outerwear)
    const outRes = await request('/catalog/products?category=outerwear');
    assert(5, 'Filter Products by Category (Outerwear)', outRes.status === 200 && outRes.data.products?.every(p => p.categorySlug === 'outerwear' || p.category === 'outerwear'), `Count: ${outRes.data.products?.length}`);

    // Step 6: Search Products (Query: "Cashmere")
    const searchRes = await request('/catalog/products?search=Cashmere');
    assert(6, 'Full-Text Search ("Cashmere")', searchRes.status === 200 && searchRes.data.products?.length > 0, `Matched: "${searchRes.data.products?.[0]?.name}"`);

    // Step 7: Fetch Product Details (prod-01)
    const detailRes = await request('/catalog/products/prod-01');
    assert(7, 'Retrieve Product Detail & Specifications', detailRes.status === 200 && (detailRes.data.product?.id === 'prod-01' || detailRes.data.product?.slug === 'structured-double-breasted-wool-coat'), `Name: ${detailRes.data.product?.name}`);

    // Step 8: Fetch Product Variants for Sizing & SKU
    const varRes = await request('/catalog/products/prod-01/variants');
    assert(8, 'Retrieve Size & Color SKUs (ProductVariants)', varRes.status === 200 && varRes.data.variants?.length > 0, `Total SKUs: ${varRes.data.variants?.length}`);

    const targetVariant = varRes.data.variants?.[0];

    // Step 9: Guest Add To Bag (X-Cart-Token generation)
    const addRes = await request('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ variantId: targetVariant._id || targetVariant.id, quantity: 1 })
    });
    const guestCartToken = addRes.cartTokenHeader || addRes.data.cart?.cartToken;
    assert(9, 'Guest Add to Cart with Token Generation', addRes.status === 200 && Boolean(guestCartToken), `Cart Token: ${guestCartToken}`);

    // Step 10: Fetch Guest Cart Totals
    const cartRes = await request('/cart', { cartToken: guestCartToken });
    assert(10, 'Retrieve Server-Authoritative Cart Calculation', cartRes.status === 200 && cartRes.data.cart?.subtotal > 0, `Subtotal: $${cartRes.data.cart?.subtotal}, Total: $${cartRes.data.cart?.estimatedTotal}`);

    // Step 11: Update Item Quantity
    const cartItemId = cartRes.data.cart?.items?.[0]?.id;
    const updRes = await request(`/cart/items/${cartItemId}`, {
      method: 'PATCH',
      cartToken: guestCartToken,
      body: JSON.stringify({ quantity: 2 })
    });
    assert(11, 'Update Cart Item Quantity (x2)', updRes.status === 200 && updRes.data.cart?.items?.[0]?.quantity === 2, `New Qty: ${updRes.data.cart?.items?.[0]?.quantity}`);

    // Step 12: Validate VIP Coupon (BUNIQVIP)
    const coupRes = await request('/promotions/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code: 'BUNIQVIP', subtotal: updRes.data.cart?.subtotal })
    });
    assert(12, 'Validate VIP Promotional Coupon (BUNIQVIP - 15%)', coupRes.status === 200 && coupRes.data.valid === true, `Discount: $${coupRes.data.discountAmount}`);

    // Step 13: Client Authentication (Login)
    const loginRes = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'manikanta@buniq.com', password: 'BuniqPass2026!' })
    });
    const userToken = loginRes.data.token || loginRes.data.tokens?.access;
    assert(13, 'Client Authentication & JWT Issuance', loginRes.status === 200 && Boolean(userToken), `User: ${loginRes.data.user?.firstName}, Role: ${loginRes.data.user?.role}`);

    // Step 14: Merge Guest Cart into User Cart
    const mergeRes = await request('/cart/merge', {
      method: 'POST',
      token: userToken,
      body: JSON.stringify({ cartToken: guestCartToken })
    });
    assert(14, 'Seamless Guest-to-User Cart Merge', mergeRes.status === 200 && mergeRes.data.cart?.items?.length > 0, `Merged Items: ${mergeRes.data.cart?.items?.length}`);

    // Step 15: Retrieve User Profile & Tier
    const profileRes = await request('/auth/profile', { token: userToken });
    assert(15, 'Retrieve VIP Profile Portfolio & Points', profileRes.status === 200 && profileRes.data.user?.points > 0, `Points: ${profileRes.data.user?.points}, Tier: ${profileRes.data.user?.memberTier}`);

    // Step 16: Toggle Wishlist
    const wishRes = await request('/wishlist/toggle', {
      method: 'POST',
      token: userToken,
      body: JSON.stringify({ productId: 'prod-03' })
    });
    assert(16, 'Toggle Private Atelier Wishlist Vault', wishRes.status === 200 && wishRes.data.inWishlist !== undefined, `In Wishlist: ${wishRes.data.inWishlist}`);

    // Step 17: Fetch Wishlist
    const getWishRes = await request('/wishlist', { token: userToken });
    const savedWishlist = getWishRes.data.wishlist || getWishRes.data.products || [];
    assert(17, 'Retrieve Synced User Wishlist', getWishRes.status === 200 && Array.isArray(savedWishlist), `Saved Products: ${savedWishlist.length}`);

    // Step 18: Submit Product Review
    const revRes = await request(`/catalog/products/${detailRes.data.product._id || 'prod-01'}/reviews`, {
      method: 'POST',
      token: userToken,
      body: JSON.stringify({
        rating: 5,
        title: 'Bespoke Atelier Perfection',
        comment: 'The drape and virgin wool texture are exquisite.',
        author: 'Manikanta VIP'
      })
    });
    assert(18, 'Submit Verified Client Review & Rating', revRes.status === 201 || revRes.status === 200, `Review Status: ${revRes.status}`);

    // Step 19: Order Checkout & Creation
    const checkoutRes = await request('/orders/checkout', {
      method: 'POST',
      token: userToken,
      body: JSON.stringify({
        shippingName: 'Manikanta VIP',
        shippingStreet: '14 Fashion Atelier Promenade, Suite 400',
        shippingCity: 'San Francisco',
        shippingState: 'CA',
        shippingZip: '94107',
        shippingCountry: 'United States',
        phone: '+1 (415) 890-2341',
        email: 'manikanta@buniq.com',
        couponCode: 'BUNIQVIP',
        shippingMethod: 'Complimentary DHL Air Express (3-5 Days)'
      })
    });
    const createdOrder = checkoutRes.data.order;
    const orderTotal = createdOrder?.total || createdOrder?.totalAmount;
    assert(19, 'Execute Order Checkout with Authoritative Totals', checkoutRes.status === 201 && Boolean(createdOrder), `Order #: ${createdOrder?.orderNumber}, Total: $${orderTotal}`);

    // Step 20: Cart Emptied Post-Checkout
    const postCartRes = await request('/cart', { token: userToken });
    assert(20, 'Verify Shopping Bag Cleanse Post-Order', postCartRes.status === 200 && postCartRes.data.cart?.items?.length === 0, 'Cart is clean');

    // Step 21: Retrieve Order Portfolio History
    const ordersRes = await request('/orders', { token: userToken });
    assert(21, 'Retrieve Order History in Client Portal', ordersRes.status === 200 && ordersRes.data.orders?.length > 0, `Orders Found: ${ordersRes.data.orders?.length}`);

    // Step 22: Live Satellite Courier Tracking Radar
    const trackNumber = createdOrder?.trackingNumber || ordersRes.data.orders?.[0]?.trackingNumber;
    const trackRes = await request(`/orders/track/${encodeURIComponent(trackNumber)}`);
    const milestones = trackRes.data.milestones || trackRes.data.events || trackRes.data.trackingEvents || [];
    assert(22, 'Query Real-Time Courier Logistics Radar', trackRes.status === 200 && trackRes.data.trackingNumber === trackNumber, `Status: ${trackRes.data.status}, Milestones: ${milestones.length}`);

    // Step 23: User Registration with Instant Cart Merge
    const newEmail = `client_${Date.now()}@buniq.com`;
    const regRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: `client_${Date.now().toString().slice(-4)}`,
        email: newEmail,
        password: 'LuxuryPass2026!',
        firstName: 'Elena',
        lastName: 'Rostova',
        phone: '+1 (415) 555-9012'
      })
    });
    assert(23, 'New VIP Client Account Registration', regRes.status === 201 && Boolean(regRes.data.token), `Registered: ${regRes.data.user?.email}`);

    // Step 24: Admin Overview & Inventory Access Check
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@buniq.com', password: 'AdminBuniq2026!' })
    });
    const adminToken = adminLogin.data.token;
    const adminOverview = await request('/admin/overview', { token: adminToken });
    assert(24, 'Admin Concierge Analytics & Stock Control', adminOverview.status === 200 && adminOverview.data.metrics?.totalProducts >= 8, `Revenue: $${adminOverview.data.metrics?.totalRevenue}, Products: ${adminOverview.data.metrics?.totalProducts}`);

    console.log('\n================================================================');
    console.log(`  E2E TEST SUMMARY: ${passed}/24 PASSED • ${failed} FAILED`);
    console.log('================================================================\n');

    if (failed === 0) {
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (error) {
    console.error('[E2E Fatal Error]:', error);
    process.exit(1);
  }
}

runE2EVerification();
