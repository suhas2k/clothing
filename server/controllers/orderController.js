const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const ProductVariant = require('../models/ProductVariant');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const { getActiveCart } = require('./cartController');
const { calculateCartTotals } = require('../utils/calculateTotals');

// Helper to generate order number
const generateOrderNumber = () => {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `BQ-${digits}`;
};

// Helper to generate DHL VIP tracking number
const generateTrackingNumber = () => {
  const digits = Math.floor(100000000 + Math.random() * 900000000);
  return `DHL-EX-${digits}US`;
};

// @desc    Process checkout and place order
// @route   POST /api/orders/checkout
// @access  Public / Authenticated
const checkout = async (req, res, next) => {
  try {
    const {
      email,
      firstName,
      lastName,
      phone,
      shippingName,
      shippingStreet,
      shippingApartment,
      shippingCity,
      shippingState,
      shippingZip,
      shippingCountry,
      shippingMethod = 'Complimentary White-Glove Shipping',
      couponCode,
      paymentMethod = 'Credit Card',
      notes
    } = req.body;

    if (!shippingName || !shippingStreet || !shippingCity || !shippingState || !shippingZip) {
      return res.status(400).json({
        success: false,
        detail: 'Complete shipping address (name, street, city, state, postal code) is required.'
      });
    }

    const customerEmail = req.user ? req.user.email : (email || '').toLowerCase().trim();
    if (!customerEmail) {
      return res.status(400).json({
        success: false,
        detail: 'Customer email address is required.'
      });
    }

    // 1. Locate Shopping Bag
    const cart = await getActiveCart(req);
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        detail: 'Your shopping bag is empty. Please add items before checkout.'
      });
    }

    // 2. Fetch all referenced ProductVariants
    const variantIds = cart.items.map(i => i.variant._id || i.variant);
    const variants = await ProductVariant.find({ _id: { $in: variantIds } }).populate('product');
    const variantMap = new Map(variants.map(v => [v._id.toString(), v]));

    // 3. Verify Stock & Active Status
    for (const item of cart.items) {
      const vId = (item.variant._id || item.variant).toString();
      const variant = variantMap.get(vId);

      if (!variant || !variant.isActive || !variant.product || !variant.product.isActive) {
        return res.status(400).json({
          success: false,
          detail: 'One or more garments in your bag are no longer available.'
        });
      }

      if (variant.stockQuantity < item.quantity) {
        return res.status(400).json({
          success: false,
          detail: `Insufficient stock for '${variant.product.name} (${variant.colorName}/${variant.size})'. Only ${variant.stockQuantity} available, but ${item.quantity} requested.`
        });
      }
    }

    // 4. Calculate Subtotal
    let subtotal = 0;
    const orderItemSnapshots = [];

    for (const item of cart.items) {
      const vId = (item.variant._id || item.variant).toString();
      const variant = variantMap.get(vId);
      const product = variant.product;
      const unitPrice = variant.priceOverride ?? product.price;
      const totalPrice = Number((unitPrice * item.quantity).toFixed(2));
      subtotal += totalPrice;

      const primaryImg = product.images.find(img => img.isPrimary) || product.images[0];

      orderItemSnapshots.push({
        product: product._id,
        variant: variant._id,
        productId: product.productId,
        productName: product.name,
        sku: variant.sku,
        colorName: variant.colorName,
        colorHex: variant.colorHex,
        size: variant.size,
        imageUrl: primaryImg?.url || '',
        unitPrice,
        quantity: item.quantity,
        totalPrice
      });
    }

    subtotal = Number(subtotal.toFixed(2));

    // 5. Coupon Validation & Discount Calculation
    let discountAmount = 0;
    let validCouponCode = '';
    let couponDoc = null;

    if (couponCode) {
      couponDoc = await Coupon.findOne({ code: couponCode.trim().toUpperCase() });
      if (couponDoc) {
        const { valid } = couponDoc.isValidFor(subtotal);
        if (valid) {
          discountAmount = couponDoc.calculateDiscount(subtotal);
          validCouponCode = couponDoc.code;
        }
      }
    }

    // 6. Calculate Totals (Shipping & Tax)
    const totals = calculateCartTotals(orderItemSnapshots, discountAmount, shippingMethod);

    // 7. Atomic Inventory Deduction
    for (const item of cart.items) {
      const vId = (item.variant._id || item.variant).toString();
      await ProductVariant.findOneAndUpdate(
        { _id: vId, stockQuantity: { $gte: item.quantity } },
        { $inc: { stockQuantity: -item.quantity } }
      );
    }

    // 8. Create Order Document
    const orderNumber = generateOrderNumber();
    const trackingNumber = generateTrackingNumber();

    const order = await Order.create({
      orderNumber,
      user: req.user ? req.user._id : null,
      guestEmail: customerEmail,
      status: 'Processing',
      paymentStatus: 'Paid',
      paymentMethod,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      couponCode: validCouponCode,
      shippingFee: totals.shippingFee,
      shippingMethod: totals.shippingMethod,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
      shippingAddress: {
        name: shippingName,
        street: shippingStreet,
        apartment: shippingApartment || '',
        city: shippingCity,
        state: shippingState,
        zip: shippingZip,
        country: shippingCountry || 'United States',
        phone: phone || ''
      },
      trackingNumber,
      carrier: 'DHL Express VIP Air',
      estimatedDelivery: '3-5 Business Days (Insured White-Glove)',
      items: orderItemSnapshots,
      trackingEvents: [{
        statusLabel: 'Order Confirmed & Atelier Dispatched',
        location: 'Florence & San Francisco Atelier',
        description: 'Your order is confirmed and scheduled for precision garment preparation.',
        timestamp: new Date()
      }],
      notes: notes || ''
    });

    // 9. Update Coupon Usage
    if (couponDoc && validCouponCode) {
      couponDoc.timesUsed += 1;
      await couponDoc.save();
    }

    // 10. Clear Cart
    cart.items = [];
    await cart.save();

    // 11. Award VIP Loyalty Points (10% of order total)
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { points: Math.floor(totals.totalAmount * 0.10) }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        date: new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discountAmount,
        shipping: order.shippingFee,
        tax: order.taxAmount,
        total: order.totalAmount,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        trackingNumber: order.trackingNumber,
        carrier: order.carrier,
        estimatedDelivery: order.estimatedDelivery,
        shippingAddress: order.shippingAddress,
        trackingEvents: order.trackingEvents
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order history for authenticated user
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

    const formattedOrders = orders.map(order => ({
      id: order.orderNumber,
      _id: order._id,
      orderNumber: order.orderNumber,
      date: new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discountAmount,
      shipping: order.shippingFee,
      tax: order.taxAmount,
      total: order.totalAmount,
      status: order.status,
      paymentStatus: order.paymentStatus,
      trackingNumber: order.trackingNumber,
      carrier: order.carrier,
      estimatedDelivery: order.estimatedDelivery,
      shippingAddress: order.shippingAddress,
      trackingEvents: order.trackingEvents
    }));

    res.status(200).json({
      success: true,
      count: formattedOrders.length,
      orders: formattedOrders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order details by order number
// @route   GET /api/orders/:orderNumber
// @access  Public / Authenticated
const getOrderByNumber = async (req, res, next) => {
  try {
    const { orderNumber } = req.params;
    const { email } = req.query;

    const query = { orderNumber: orderNumber.trim() };
    if (req.user) {
      query.$or = [{ user: req.user._id }, { guestEmail: req.user.email }];
    } else if (email) {
      query.guestEmail = email.toLowerCase().trim();
    }

    const order = await Order.findOne(query);
    if (!order) {
      return res.status(404).json({
        success: false,
        detail: 'Order not found or you do not have permission to view it.'
      });
    }

    res.status(200).json({
      success: true,
      order: {
        id: order.orderNumber,
        _id: order._id,
        orderNumber: order.orderNumber,
        date: new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discountAmount,
        shipping: order.shippingFee,
        tax: order.taxAmount,
        total: order.totalAmount,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        trackingNumber: order.trackingNumber,
        carrier: order.carrier,
        estimatedDelivery: order.estimatedDelivery,
        shippingAddress: order.shippingAddress,
        trackingEvents: order.trackingEvents
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Track order shipment by orderNumber or trackingNumber
// @route   GET /api/orders/track/:query
// @access  Public
const trackOrder = async (req, res, next) => {
  try {
    const { query } = req.params;
    const order = await Order.findOne({
      $or: [
        { trackingNumber: query.trim() },
        { orderNumber: query.trim() }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        detail: 'No order found matching the provided tracking or order number.'
      });
    }

    res.status(200).json({
      success: true,
      orderNumber: order.orderNumber,
      status: order.status,
      carrier: order.carrier,
      trackingNumber: order.trackingNumber,
      estimatedDelivery: order.estimatedDelivery,
      shippingAddress: order.shippingAddress,
      trackingEvents: order.trackingEvents,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Simulate payment status transition (mock payment test)
// @route   POST /api/orders/:orderNumber/mock-pay
// @access  Public
const mockPayment = async (req, res, next) => {
  try {
    const { orderNumber } = req.params;
    const { paymentStatus = 'Paid' } = req.body;

    const order = await Order.findOne({ orderNumber });
    if (!order) {
      return res.status(404).json({ success: false, detail: 'Order not found.' });
    }

    order.paymentStatus = paymentStatus;
    if (paymentStatus === 'Paid' && order.status === 'Pending') {
      order.status = 'Processing';
    }
    await order.save();

    res.status(200).json({
      success: true,
      message: `Order ${orderNumber} payment status updated to ${paymentStatus}.`,
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      status: order.status
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkout,
  getOrders,
  getOrderByNumber,
  trackOrder,
  mockPayment
};
