const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductByIdOrSlug,
  getProductVariants
} = require('../controllers/productController');
const { createReview } = require('../controllers/reviewController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.get('/', getProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);
router.get('/:id/variants', getProductVariants);
router.post('/:productId/reviews', optionalAuth, createReview);

module.exports = router;
