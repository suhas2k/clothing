const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true
  },
  phone: {
    type: String,
    default: '',
    trim: true
  },
  streetAddress: {
    type: String,
    required: [true, 'Street address is required'],
    trim: true
  },
  apartment: {
    type: String,
    default: '',
    trim: true
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    trim: true
  },
  state: {
    type: String,
    required: [true, 'State/Province is required'],
    trim: true
  },
  postalCode: {
    type: String,
    required: [true, 'Postal / ZIP code is required'],
    trim: true
  },
  country: {
    type: String,
    default: 'United States',
    trim: true
  },
  isDefaultShipping: {
    type: Boolean,
    default: false
  },
  isDefaultBilling: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

addressSchema.pre('save', async function (next) {
  if (this.isDefaultShipping) {
    await this.constructor.updateMany(
      { user: this.user, _id: { $ne: this._id } },
      { isDefaultShipping: false }
    );
  }
  if (this.isDefaultBilling) {
    await this.constructor.updateMany(
      { user: this.user, _id: { $ne: this._id } },
      { isDefaultBilling: false }
    );
  }
  next();
});

const Address = mongoose.model('Address', addressSchema);
module.exports = Address;
