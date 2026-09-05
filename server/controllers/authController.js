const User = require('../models/User');
const Address = require('../models/Address');
const Cart = require('../models/Cart');
const generateToken = require('../utils/generateToken');

// Helper to merge guest cart upon login/register
const mergeGuestCart = async (userId, cartToken) => {
  if (!cartToken) return;
  try {
    const guestCart = await Cart.findOne({ cartToken, user: null, isActive: true }).populate('items.variant');
    if (!guestCart || guestCart.items.length === 0) return;

    let userCart = await Cart.findOne({ user: userId, isActive: true });
    if (!userCart) {
      guestCart.user = userId;
      await guestCart.save();
      return;
    }

    for (const gItem of guestCart.items) {
      if (!gItem.variant) continue;
      const existingItem = userCart.items.find(
        uItem => uItem.variant.toString() === gItem.variant._id.toString()
      );

      if (existingItem) {
        existingItem.quantity = Math.min(
          existingItem.quantity + gItem.quantity,
          gItem.variant.stockQuantity || 99
        );
      } else {
        userCart.items.push({
          variant: gItem.variant._id,
          quantity: gItem.quantity
        });
      }
    }

    await userCart.save();
    guestCart.isActive = false;
    await guestCart.save();
  } catch (err) {
    console.error('Error merging guest cart:', err);
  }
};

// @desc    Register a new customer account
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { username, email, password, firstName, lastName, phone, cartToken } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        detail: 'Username, email, and password are required.'
      });
    }

    const emailExists = await User.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return res.status(400).json({
        success: false,
        detail: 'An account with this email address already exists.'
      });
    }

    const usernameExists = await User.findOne({ username });
    if (usernameExists) {
      return res.status(400).json({
        success: false,
        detail: 'This username is already taken. Please choose another.'
      });
    }

    const user = await User.create({
      username,
      email: email.toLowerCase(),
      password,
      firstName: firstName || '',
      lastName: lastName || '',
      phone: phone || ''
    });

    if (cartToken) {
      await mergeGuestCart(user._id, cartToken);
    }

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        memberTier: user.memberTier,
        points: user.points
      },
      tokens: {
        access: token,
        tokenType: 'Bearer'
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate customer & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { username, email, password, cartToken } = req.body;
    const identifier = username || email;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        detail: 'Please provide both username/email and password.'
      });
    }

    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { username: identifier }
      ]
    }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        detail: 'Invalid credentials. Please verify your email/username and password.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        detail: 'This account has been deactivated.'
      });
    }

    if (cartToken) {
      await mergeGuestCart(user._id, cartToken);
    }

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        memberTier: user.memberTier,
        points: user.points
      },
      tokens: {
        access: token,
        tokenType: 'Bearer'
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const addresses = await Address.find({ user: req.user._id }).sort({ isDefaultShipping: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        memberTier: user.memberTier,
        points: user.points,
        addresses
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PATCH /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const { firstName, lastName, phone, email } = req.body;

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;

    if (email && email.toLowerCase() !== user.email) {
      const emailExists = await User.findOne({ email: email.toLowerCase() });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          detail: 'Email address already in use by another account.'
        });
      }
      user.email = email.toLowerCase();
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        memberTier: user.memberTier,
        points: user.points
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   POST /api/auth/password/change
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        detail: 'Both current and new passwords are required.'
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(oldPassword))) {
      return res.status(400).json({
        success: false,
        detail: 'Current password does not match.'
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Address Management
const getAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.user._id }).sort({ isDefaultShipping: -1, createdAt: -1 });
    res.status(200).json({ success: true, count: addresses.length, addresses });
  } catch (error) {
    next(error);
  }
};

const createAddress = async (req, res, next) => {
  try {
    const { fullName, phone, streetAddress, apartment, city, state, postalCode, country, isDefaultShipping, isDefaultBilling } = req.body;
    const address = await Address.create({
      user: req.user._id,
      fullName,
      phone,
      streetAddress,
      apartment,
      city,
      state,
      postalCode,
      country: country || 'United States',
      isDefaultShipping: Boolean(isDefaultShipping),
      isDefaultBilling: Boolean(isDefaultBilling)
    });

    res.status(201).json({ success: true, message: 'Address added successfully.', address });
  } catch (error) {
    next(error);
  }
};

const updateAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
    if (!address) {
      return res.status(404).json({ success: false, detail: 'Address not found.' });
    }

    Object.assign(address, req.body);
    await address.save();

    res.status(200).json({ success: true, message: 'Address updated.', address });
  } catch (error) {
    next(error);
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const deleted = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ success: false, detail: 'Address not found.' });
    }
    res.status(200).json({ success: true, message: 'Address removed.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress
};
