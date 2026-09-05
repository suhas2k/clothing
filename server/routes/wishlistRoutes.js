const express = require('express');
const router = express.Router();
const {
  getWishlist,
  toggleWishlistItem,
  removeWishlistItem
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getWishlist);
router.post('/toggle', toggleWishlistItem);
router.delete('/:productId', removeWishlistItem);

module.exports = router;
