const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Submit a review for a product
// @route   POST /api/catalog/products/:productId/reviews
// @access  Public / Authenticated
const createReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { author, rating, title, comment } = req.body;

    const product = await Product.findOne({
      $or: [
        { productId },
        { slug: productId },
        { _id: productId.match(/^[0-9a-fA-F]{24}$/) ? productId : null }
      ]
    });

    if (!product) {
      return res.status(404).json({ success: false, detail: 'Product not found.' });
    }

    const reviewAuthor = req.user
      ? (req.user.firstName ? `${req.user.firstName} ${req.user.lastName}`.trim() : req.user.username)
      : (author || '').trim();

    if (!reviewAuthor) {
      return res.status(400).json({ success: false, detail: 'Author name is required.' });
    }

    if (!title || !comment) {
      return res.status(400).json({ success: false, detail: 'Review title and comment are required.' });
    }

    const numRating = Number(rating) || 5;
    if (numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, detail: 'Rating must be an integer between 1 and 5.' });
    }

    // Check for verified purchase
    let verified = false;
    if (req.user) {
      const orderMatch = await Order.findOne({
        user: req.user._id,
        'items.product': product._id,
        paymentStatus: 'Paid'
      });
      verified = Boolean(orderMatch);
    }

    const review = await Review.create({
      product: product._id,
      user: req.user ? req.user._id : null,
      author: reviewAuthor,
      rating: numRating,
      title: title.trim(),
      comment: comment.trim(),
      verified,
      isApproved: true
    });

    // Recalculate average rating & review count
    const approvedReviews = await Review.find({ product: product._id, isApproved: true });
    const count = approvedReviews.length;
    const avgRating = count > 0
      ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / count
      : 5.0;

    product.rating = Number(avgRating.toFixed(2));
    product.reviewCount = count;
    await product.save();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully.',
      review: {
        id: review._id,
        author: review.author,
        rating: review.rating,
        date: 'Just now',
        title: review.title,
        comment: review.comment,
        verified: review.verified
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createReview };
