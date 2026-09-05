const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const ProductVariant = require('../models/ProductVariant');
const { formatProductResponse } = require('./productController');

// @desc    Get authenticated customer wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
      path: 'products',
      populate: { path: 'category', select: 'name slug' }
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, products: [] });
    }

    const productIds = wishlist.products.map(p => p._id);
    const variants = await ProductVariant.find({ product: { $in: productIds }, isActive: true });

    const formattedProducts = wishlist.products.map(p => {
      const prodVariants = variants.filter(v => v.product.toString() === p._id.toString());
      return formatProductResponse(p, prodVariants);
    });

    res.status(200).json({
      success: true,
      count: formattedProducts.length,
      wishlist: formattedProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle product in/out of wishlist
// @route   POST /api/wishlist/toggle
// @access  Private
const toggleWishlistItem = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, detail: 'productId is required.' });
    }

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

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, products: [] });
    }

    const index = wishlist.products.findIndex(p => p.toString() === product._id.toString());
    let inWishlist = false;

    if (index > -1) {
      wishlist.products.splice(index, 1);
      inWishlist = false;
    } else {
      wishlist.products.push(product._id);
      inWishlist = true;
    }

    await wishlist.save();

    res.status(200).json({
      success: true,
      inWishlist,
      message: inWishlist ? 'Product saved to wishlist.' : 'Product removed from wishlist.',
      count: wishlist.products.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
const removeWishlistItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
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

    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (wishlist) {
      wishlist.products = wishlist.products.filter(p => p.toString() !== product._id.toString());
      await wishlist.save();
    }

    res.status(200).json({
      success: true,
      inWishlist: false,
      message: 'Product removed from wishlist.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getWishlist, toggleWishlistItem, removeWishlistItem };
