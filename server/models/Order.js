const mongoose = require('mongoose');

const orderItemSnapshotSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  variant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductVariant'
  },
  productId: {
    type: String,
    required: true
  },
  productName: {
    type: String,
    required: true
  },
  sku: {
    type: String,
    required: true
  },
  colorName: {
    type: String,
    required: true
  },
  colorHex: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    default: ''
  },
  unitPrice: {
    type: Number,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  totalPrice: {
    type: Number,
    required: true
  }
});

const orderTrackingEventSchema = new mongoose.Schema({
  statusLabel: {
    type: String,
    required: true
  },
  location: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  guestEmail: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Processing', 'Tailored in Atelier', 'Dispatched', 'In Transit', 'Delivered', 'Cancelled'],
    default: 'Processing',
    index: true
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Authorized', 'Paid', 'Failed', 'Refunded'],
    default: 'Paid',
    index: true
  },
  paymentMethod: {
    type: String,
    default: 'Credit Card'
  },
  subtotal: {
    type: Number,
    required: true
  },
  discountAmount: {
    type: Number,
    default: 0
  },
  couponCode: {
    type: String,
    default: ''
  },
  shippingFee: {
    type: Number,
    default: 0
  },
  shippingMethod: {
    type: String,
    default: 'Complimentary White-Glove Shipping'
  },
  taxAmount: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true
  },
  shippingAddress: {
    name: { type: String, required: true },
    street: { type: String, required: true },
    apartment: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
    country: { type: String, default: 'United States' },
    phone: { type: String, default: '' }
  },
  trackingNumber: {
    type: String,
    default: '',
    index: true
  },
  carrier: {
    type: String,
    default: 'DHL Express VIP Air'
  },
  estimatedDelivery: {
    type: String,
    default: ''
  },
  items: [orderItemSnapshotSchema],
  trackingEvents: [orderTrackingEventSchema],
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
