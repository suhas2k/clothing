const Category = require('../models/Category');

// @desc    Get all categories
// @route   GET /api/catalog/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ displayOrder: 1, name: 1 });
    res.status(200).json({
      success: true,
      count: categories.length,
      categories: categories.map(c => ({
        id: c.slug,
        name: c.name,
        slug: c.slug,
        itemCount: c.itemCount,
        image: c.imageUrl,
        imageUrl: c.imageUrl,
        description: c.description
      }))
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single category by slug/ID
// @route   GET /api/catalog/categories/:id
// @access  Public
const getCategoryById = async (req, res, next) => {
  try {
    const param = req.params.id;
    const category = await Category.findOne({
      $or: [
        { slug: param.toLowerCase() },
        { _id: param.match(/^[0-9a-fA-F]{24}$/) ? param : null }
      ]
    });

    if (!category) {
      return res.status(404).json({ success: false, detail: 'Category not found.' });
    }

    res.status(200).json({
      success: true,
      category: {
        id: category.slug,
        name: category.name,
        slug: category.slug,
        itemCount: category.itemCount,
        image: category.imageUrl,
        imageUrl: category.imageUrl,
        description: category.description
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, getCategoryById };
