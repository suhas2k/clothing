const calculateCartTotals = (items, discountAmount = 0, shippingMethod = 'Complimentary White-Glove Shipping') => {
  let subtotal = 0;
  let totalItems = 0;

  for (const item of items) {
    const unitPrice = item.variant?.priceOverride ?? item.variant?.product?.price ?? item.unitPrice ?? 0;
    const qty = item.quantity || 1;
    subtotal += unitPrice * qty;
    totalItems += qty;
  }

  subtotal = Number(subtotal.toFixed(2));
  const safeDiscount = Math.min(Number(discountAmount.toFixed(2)), subtotal);
  const netSubtotal = Math.max(0, subtotal - safeDiscount);

  const freeThreshold = Number(process.env.FREE_SHIPPING_THRESHOLD || 300);
  const standardFee = Number(process.env.STANDARD_SHIPPING_FEE || 25);
  const expressFee = Number(process.env.EXPRESS_SHIPPING_FEE || 45);

  let shippingFee = 0;
  if (subtotal > 0) {
    if (shippingMethod.toLowerCase().includes('express')) {
      shippingFee = expressFee;
    } else if (netSubtotal >= freeThreshold) {
      shippingFee = 0;
    } else {
      shippingFee = standardFee;
    }
  }

  const taxRate = Number(process.env.DEFAULT_TAX_RATE || 0.08);
  const taxAmount = Number((netSubtotal * taxRate).toFixed(2));
  const totalAmount = Number((netSubtotal + shippingFee + taxAmount).toFixed(2));

  return {
    totalItems,
    subtotal,
    discountAmount: safeDiscount,
    netSubtotal,
    shippingFee,
    shippingMethod,
    taxAmount,
    totalAmount
  };
};

module.exports = { calculateCartTotals };
