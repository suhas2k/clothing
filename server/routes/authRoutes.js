const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public auth routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected profile routes
router.route('/profile')
  .get(protect, getUserProfile)
  .patch(protect, updateUserProfile);

router.post('/password/change', protect, changePassword);

// Customer addresses
router.route('/addresses')
  .get(protect, getAddresses)
  .post(protect, createAddress);

router.route('/addresses/:id')
  .put(protect, updateAddress)
  .delete(protect, deleteAddress);

module.exports = router;
