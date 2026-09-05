const Cart = require('../models/Cart');
const ProductVariant = require('../models/ProductVariant');
const Product = require('../models/Product');
const { calculateCartTotals } = require('../utils/calculateTotals');

// Helper to format cart response with fully calculated totals
const formatCartResponse = (cart) => {
  const items = (cart.items || []).map(item => {
    const variant = item.variant;
    const product = variant?.product;
    const unitPrice = variant?.priceOverride ?? product?.price ?? 0;
    const primaryImg = product?.images?.find(img => img.isPrimary) || product?.images?.[0];

    return {
      id: item._id,
      variantId: variant?._id,
      sku: variant?.sku,
      productId: product?.productId,
      productName: product?.name,
      productSlug: product?.slug,
      colorName: variant?.colorName,
      colorHex: variant?.colorHex,
      size: variant?.size,
      imageUrl: primaryImg?.url || '',
      unitPrice,
      quantity: item.quantity,
      subtotal: Number((unitPrice * item.quantity).toFixed(2)),
      availableStock: variant?.stockQuantity || 0,
      inStock: (variant?.stockQuantity || 0) >= item.quantity
    };
  });

  const totals = calculateCartTotals(items);

  return {
    id: cart._id,
    cartToken: cart.cartToken,
    items,
    totalItems: totals.totalItems,
    subtotal: totals.subtotal,
    shippingEstimate: totals.shippingFee,
    taxEstimate: totals.taxAmount,
    estimatedTotal: totals.totalAmount,
    updatedAt: cart.updatedAt
  };
};

// Helper to get or create active cart
const getActiveCart = async (req) => {
  const cartToken = req.cartToken;
  let cart;

  if (req.user) {
    cart = await Cart.findOne({ user: req.user._id, isActive: true })
      .populate({
        path: 'items.variant',
        populate: { path: 'product', select: 'productId name slug price images' }
      });

    // If user cart is empty or null, check if a guest cart with items was passed in cartToken
    if ((!cart || cart.items.length === 0) && cartToken) {
      const guestCart = await Cart.findOne({ cartToken, user: null, isActive: true })
        .populate({
          path: 'items.variant',
          populate: { path: 'product', select: 'productId name slug price images' }
        });

      if (guestCart && guestCart.items.length > 0) {
        if (!cart) {
          guestCart.user = req.user._id;
          await guestCart.save();
          return guestCart;
        } else {
          for (const gItem of guestCart.items) {
            cart.items.push({
              variant: gItem.variant._id || gItem.variant,
              quantity: gItem.quantity
            });
          }
          await cart.save();
          guestCart.isActive = false;
          await guestCart.save();
          return cart;
        }
      }
    }

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        cartToken,
        items: []
      });
    }
  } else {
    cart = await Cart.findOne({ cartToken, user: null, isActive: true })
      .populate({
        path: 'items.variant',
        populate: { path: 'product', select: 'productId name slug price images' }
      });

    if (!cart) {
      cart = await Cart.create({
        cartToken,
        items: []
      });
    }
  }

  return cart;
};

// @desc    Get current shopping bag
// @route   GET /api/cart
// @access  Public / Authenticated
const getCart = async (req, res, next) => {
  try {
    const cart = await getActiveCart(req);
    res.status(200).json({
      success: true,
      cart: formatCartResponse(cart)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to shopping bag
// @route   POST /api/cart/items
// @access  Public / Authenticated
const addCartItem = async (req, res, next) => {
  try {
    const { variantId, productId, colorName, size, quantity = 1 } = req.body;
    const qty = parseInt(quantity, 10) || 1;

    if (qty <= 0) {
      return res.status(400).json({ success: false, detail: 'Quantity must be at least 1.' });
    }

    let variant;
    if (variantId) {
      variant = await ProductVariant.findById(variantId).populate('product');
    } else if (productId && colorName && size) {
      const product = await Product.findOne({
        $or: [{ productId }, { slug: productId }, { _id: productId.match(/^[0-9a-fA-F]{24}$/) ? productId : null }]
      });
      if (!product) {
        return res.status(404).json({ success: false, detail: 'Product not found.' });
      }

      variant = await ProductVariant.findOne({
        product: product._id,
        colorName: new RegExp(`^${colorName}$`, 'i'),
        size: new RegExp(`^${size}$`, 'i'),
        isActive: true
      }).populate('product');
    }

    if (!variant || !variant.isActive) {
      return res.status(404).json({
        success: false,
        detail: 'Selected product variant is unavailable or does not exist.'
      });
    }

    const cart = await getActiveCart(req);
    const existingIndex = cart.items.findIndex(
      item => item.variant?._id?.toString() === variant._id.toString() || item.variant?.toString() === variant._id.toString()
    );

    let finalQuantity = qty;
    if (existingIndex > -1) {
      finalQuantity = cart.items[existingIndex].quantity + qty;
    }

    // Inventory verification
    if (finalQuantity > variant.stockQuantity) {
      return res.status(400).json({
        success: false,
        detail: `Cannot add ${qty} more. Requested bag quantity (${finalQuantity}) exceeds available stock (${variant.stockQuantity}).`
      });
    }

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity = finalQuantity;
    } else {
      cart.items.push({
        variant: variant._id,
        quantity: qty
      });
    }

    await cart.save();
    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items.variant',
      populate: { path: 'product', select: 'productId name slug price images' }
    });

    res.status(200).json({
      success: true,
      message: `Added ${variant.product.name} (${variant.colorName} / ${variant.size}) to shopping bag.`,
      cart: formatCartResponse(updatedCart)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PATCH /api/cart/items/:id
// @access  Public / Authenticated
const updateCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const qty = parseInt(quantity, 10);

    const cart = await getActiveCart(req);
    const itemIndex = cart.items.findIndex(item => item._id.toString() === id);

    if (itemIndex === -1) {
      return res.status(404).json({ success: false, detail: 'Cart item not found.' });
    }

    if (isNaN(qty) || qty <= 0) {
      cart.items.splice(itemIndex, 1);
      await cart.save();

      const updatedCart = await Cart.findById(cart._id).populate({
        path: 'items.variant',
        populate: { path: 'product', select: 'productId name slug price images' }
      });

      return res.status(200).json({
        success: true,
        message: 'Item removed from shopping bag.',
        cart: formatCartResponse(updatedCart)
      });
    }

    const item = cart.items[itemIndex];
    const variant = await ProductVariant.findById(item.variant._id || item.variant);

    if (variant && qty > variant.stockQuantity) {
      return res.status(400).json({
        success: false,
        detail: `Only ${variant.stockQuantity} units available in stock.`
      });
    }

    cart.items[itemIndex].quantity = qty;
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items.variant',
      populate: { path: 'product', select: 'productId name slug price images' }
    });

    res.status(200).json({
      success: true,
      message: 'Shopping bag updated.',
      cart: formatCartResponse(updatedCart)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove cart item
// @route   DELETE /api/cart/items/:id
// @access  Public / Authenticated
const removeCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const cart = await getActiveCart(req);

    const itemIndex = cart.items.findIndex(item => item._id.toString() === id);
    if (itemIndex === -1) {
      return res.status(404).json({ success: false, detail: 'Cart item not found.' });
    }

    cart.items.splice(itemIndex, 1);
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items.variant',
      populate: { path: 'product', select: 'productId name slug price images' }
    });

    res.status(200).json({
      success: true,
      message: 'Item removed from shopping bag.',
      cart: formatCartResponse(updatedCart)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart/clear
// @access  Public / Authenticated
const clearCart = async (req, res, next) => {
  try {
    const cart = await getActiveCart(req);
    cart.items = [];
    await cart.save();

    res.status(200).json({
      success: true,
      message: 'Shopping bag cleared.',
      cart: formatCartResponse(cart)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Explicitly merge guest cart into user cart
// @route   POST /api/cart/merge
// @access  Private
const mergeCart = async (req, res, next) => {
  try {
    const { cartToken } = req.body;
    if (!cartToken) {
      return res.status(400).json({ success: false, detail: 'cartToken is required.' });
    }

    const guestCart = await Cart.findOne({ cartToken, user: null, isActive: true }).populate('items.variant');
    if (!guestCart) {
      return res.status(404).json({ success: false, detail: 'Guest cart not found.' });
    }

    let userCart = await Cart.findOne({ user: req.user._id, isActive: true });
    if (!userCart) {
      guestCart.user = req.user._id;
      await guestCart.save();
      return res.status(200).json({
        success: true,
        message: 'Cart merged successfully.',
        cart: formatCartResponse(guestCart)
      });
    }

    for (const gItem of guestCart.items) {
      if (!gItem.variant) continue;
      const existing = userCart.items.find(
        uItem => uItem.variant.toString() === gItem.variant._id.toString()
      );

      if (existing) {
        existing.quantity = Math.min(
          existing.quantity + gItem.quantity,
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

    const finalCart = await Cart.findById(userCart._id).populate({
      path: 'items.variant',
      populate: { path: 'product', select: 'productId name slug price images' }
    });

    res.status(200).json({
      success: true,
      message: 'Shopping bag merged successfully.',
      cart: formatCartResponse(finalCart)
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
  formatCartResponse,
  getActiveCart
};
