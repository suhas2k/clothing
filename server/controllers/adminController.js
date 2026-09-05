const Order = require('../models/Order');
const Product = require('../models/Product');
const ProductVariant = require('../models/ProductVariant');
const User = require('../models/User');
const Coupon = require('../models/Coupon');

// @desc    Get administrative dashboard metrics
// @route   GET /api/admin/overview
// @access  Private / Admin
const getAdminOverview = async (req, res, next) => {
  try {
    const [totalUsers, totalOrders, totalProducts, allOrders, lowStockVariants] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Order.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.find({ paymentStatus: 'Paid' }).select('totalAmount'),
      ProductVariant.find({ stockQuantity: { $lte: 3 }, isActive: true }).populate('product', 'name productId')
    ]);

    const totalRevenue = allOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    res.status(200).json({
      success: true,
      metrics: {
        totalUsers,
        totalOrders,
        totalProducts,
        totalRevenue: Number(totalRevenue.toFixed(2)),
        lowStockCount: lowStockVariants.length,
        lowStockVariants: lowStockVariants.map(v => ({
          sku: v.sku,
          productName: v.product?.name,
          color: v.colorName,
          size: v.size,
          stock: v.stockQuantity
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders for administration
// @route   GET /api/admin/orders
// @access  Private / Admin
const getAdminOrders = async (req, res, next) => {
  try {
    const { status, paymentStatus, page = 1, limit = 50 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Order.countDocuments(query);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status and add tracking milestone
// @route   PATCH /api/admin/orders/:id/status
// @access  Private / Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, trackingNumber, carrier, location, description } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, detail: 'Order not found.' });
    }

    if (status) order.status = status;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (carrier) order.carrier = carrier;

    if (location || description || status) {
      order.trackingEvents.push({
        statusLabel: status ? `Status updated to ${status}` : 'Shipment Progress Update',
        location: location || 'Atelier Fulfillment Center',
        description: description || `Garments status progressed to: ${status || order.status}`,
        timestamp: new Date()
      });
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: `Order ${order.orderNumber} status updated to ${order.status}.`,
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update inventory for a specific SKU variant
// @route   PUT /api/admin/variants/:id/stock
// @access  Private / Admin
const updateVariantStock = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { stockQuantity, priceOverride, isActive } = req.body;

    const variant = await ProductVariant.findById(id).populate('product');
    if (!variant) {
      return res.status(404).json({ success: false, detail: 'Product variant not found.' });
    }

    if (stockQuantity !== undefined) variant.stockQuantity = Number(stockQuantity);
    if (priceOverride !== undefined) variant.priceOverride = priceOverride === null ? null : Number(priceOverride);
    if (isActive !== undefined) variant.isActive = Boolean(isActive);

    await variant.save();

    res.status(200).json({
      success: true,
      message: `Updated SKU ${variant.sku} stock to ${variant.stockQuantity}.`,
      variant
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create promotional coupon
// @route   POST /api/admin/coupons
// @access  Private / Admin
const createAdminCoupon = async (req, res, next) => {
  try {
    const { code, description, discountType, discountValue, minOrderAmount, maxDiscountAmount, expiryDate, usageLimit } = req.body;

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      description,
      discountType: discountType || 'PERCENTAGE',
      discountValue: Number(discountValue),
      minOrderAmount: Number(minOrderAmount) || 0,
      maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      usageLimit: usageLimit ? Number(usageLimit) : null,
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: `Coupon ${coupon.code} created successfully.`,
      coupon
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminOverview,
  getAdminOrders,
  updateOrderStatus,
  updateVariantStock,
  createAdminCoupon
};
