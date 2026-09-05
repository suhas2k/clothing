const Product = require('../models/Product');
const ProductVariant = require('../models/ProductVariant');
const Category = require('../models/Category');
const Review = require('../models/Review');

// Helper to format product document matching frontend Product interface
const formatProductResponse = (product, variants = [], reviews = []) => {
  const images = product.images.map(img => img.url);

  // Group colors with distinct inStock flags
  const colorsMap = new Map();
  const sizesSet = new Set();
  let totalStock = 0;

  for (const v of variants) {
    if (!v.isActive) continue;
    sizesSet.add(v.size);
    totalStock += v.stockQuantity;

    if (!colorsMap.has(v.colorName)) {
      colorsMap.set(v.colorName, {
        name: v.colorName,
        hex: v.colorHex,
        inStock: v.stockQuantity > 0
      });
    } else if (v.stockQuantity > 0) {
      colorsMap.get(v.colorName).inStock = true;
    }
  }

  const categorySlug = product.category?.slug || 'all';

  return {
    id: product.productId,
    _id: product._id,
    name: product.name,
    slug: product.slug,
    subtitle: product.subtitle,
    category: categorySlug,
    categoryName: product.category?.name || categorySlug,
    gender: product.gender,
    price: product.price,
    originalPrice: product.originalPrice,
    discountBadge: product.discountBadge,
    rating: product.rating,
    reviewCount: product.reviewCount,
    isNew: product.isNewArrival,
    isBestSeller: product.isBestSeller,
    isFeatured: product.isFeatured,
    inStock: totalStock > 0,
    stockCount: totalStock,
    images: images.length > 0 ? images : ['/assets/images/hero_lookbook.jpg'],
    colors: Array.from(colorsMap.values()),
    sizes: Array.from(sizesSet),
    description: product.description,
    silhouette: product.silhouette,
    materials: product.materials || [],
    care: product.care || [],
    origin: product.origin,
    sustainability: product.sustainability,
    variants: variants.map(v => ({
      id: v._id,
      sku: v.sku,
      colorName: v.colorName,
      colorHex: v.colorHex,
      size: v.size,
      stockQuantity: v.stockQuantity,
      priceOverride: v.priceOverride,
      activePrice: v.priceOverride ?? product.price,
      isActive: v.isActive
    })),
    reviews: reviews.map(r => ({
      id: r._id,
      author: r.author,
      rating: r.rating,
      date: r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently',
      title: r.title,
      comment: r.comment,
      verified: r.verified
    }))
  };
};

// @desc    Get all products with filtering, search, sorting & pagination
// @route   GET /api/catalog/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      gender,
      minPrice,
      maxPrice,
      search,
      sort,
      size,
      color,
      inStock,
      isNew,
      isBestSeller,
      isFeatured,
      page = 1,
      limit = 24
    } = req.query;

    const query = { isActive: true };

    // Category Filter
    if (category && category !== 'all') {
      const catDoc = await Category.findOne({
        $or: [{ slug: category.toLowerCase() }, { _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null }]
      });
      if (catDoc) {
        query.category = catDoc._id;
      }
    }

    // Gender Filter
    if (gender && ['men', 'women', 'unisex'].includes(gender.toLowerCase())) {
      query.gender = { $in: [gender.toLowerCase(), 'unisex'] };
    }

    // Price Range Filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Flags
    if (isNew === 'true') query.isNewArrival = true;
    if (isBestSeller === 'true') query.isBestSeller = true;
    if (isFeatured === 'true') query.isFeatured = true;

    // Search Keyword
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { subtitle: searchRegex },
        { description: searchRegex },
        { materials: searchRegex },
        { origin: searchRegex },
        { sustainability: searchRegex }
      ];
    }

    // Sorting
    let sortOptions = { isFeatured: -1, isNewArrival: -1, createdAt: -1 };
    if (sort === 'price_asc') sortOptions = { price: 1 };
    else if (sort === 'price_desc') sortOptions = { price: -1 };
    else if (sort === 'newest') sortOptions = { createdAt: -1 };
    else if (sort === 'rating') sortOptions = { rating: -1 };
    else if (sort === 'popular') sortOptions = { reviewCount: -1 };

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 24;
    const skip = (pageNum - 1) * limitNum;

    // Fetch Products
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    const totalCount = await Product.countDocuments(query);

    // Fetch All Variants for these products
    const productIds = products.map(p => p._id);
    const allVariants = await ProductVariant.find({ product: { $in: productIds }, isActive: true });

    // Format & apply in-memory variant filters if size/color/inStock queried
    let formattedProducts = products.map(p => {
      const prodVariants = allVariants.filter(v => v.product.toString() === p._id.toString());
      return formatProductResponse(p, prodVariants);
    });

    if (size) {
      const sizesArray = size.split(',').map(s => s.trim().toUpperCase());
      formattedProducts = formattedProducts.filter(p =>
        p.sizes.some(s => sizesArray.includes(s.toUpperCase()))
      );
    }

    if (color) {
      const colorsArray = color.split(',').map(c => c.trim().toLowerCase());
      formattedProducts = formattedProducts.filter(p =>
        p.colors.some(c => colorsArray.includes(c.name.toLowerCase()))
      );
    }

    if (inStock === 'true') {
      formattedProducts = formattedProducts.filter(p => p.inStock);
    }

    res.status(200).json({
      success: true,
      count: formattedProducts.length,
      total: totalCount,
      page: pageNum,
      pages: Math.ceil(totalCount / limitNum),
      products: formattedProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product details with variants & reviews
// @route   GET /api/catalog/products/:idOrSlug
// @access  Public
const getProductByIdOrSlug = async (req, res, next) => {
  try {
    const lookup = req.params.idOrSlug;

    const product = await Product.findOne({
      $or: [
        { productId: lookup },
        { slug: lookup },
        { _id: lookup.match(/^[0-9a-fA-F]{24}$/) ? lookup : null }
      ]
    }).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({
        success: false,
        detail: 'Product not found.'
      });
    }

    const [variants, reviews] = await Promise.all([
      ProductVariant.find({ product: product._id, isActive: true }),
      Review.find({ product: product._id, isApproved: true }).sort({ createdAt: -1 })
    ]);

    const formatted = formatProductResponse(product, variants, reviews);

    res.status(200).json({
      success: true,
      product: formatted
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get active SKU variants for a product
// @route   GET /api/catalog/products/:id/variants
// @access  Public
const getProductVariants = async (req, res, next) => {
  try {
    const lookup = req.params.id;
    const product = await Product.findOne({
      $or: [
        { productId: lookup },
        { slug: lookup },
        { _id: lookup.match(/^[0-9a-fA-F]{24}$/) ? lookup : null }
      ]
    });

    if (!product) {
      return res.status(404).json({ success: false, detail: 'Product not found.' });
    }

    const variants = await ProductVariant.find({ product: product._id, isActive: true });
    res.status(200).json({
      success: true,
      productId: product.productId,
      variants: variants.map(v => ({
        id: v._id,
        sku: v.sku,
        colorName: v.colorName,
        colorHex: v.colorHex,
        size: v.size,
        stockQuantity: v.stockQuantity,
        priceOverride: v.priceOverride,
        activePrice: v.priceOverride ?? product.price,
        inStock: v.stockQuantity > 0
      }))
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductByIdOrSlug,
  getProductVariants,
  formatProductResponse
};
