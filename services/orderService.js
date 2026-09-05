import { apiRequest } from './apiClient.js';

export const orderService = {
  // Validate promotional coupon code against subtotal
  async validateCoupon(code, subtotal) {
    return apiRequest('/promotions/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal })
    });
  },

  // Submit checkout order
  async checkout(payload) {
    return apiRequest('/orders/checkout', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // Get authenticated customer order history
  async getOrders() {
    return apiRequest('/orders');
  },

  // Track shipment by tracking number or order number
  async trackOrder(trackingOrOrderNumber) {
    return apiRequest(`/orders/track/${encodeURIComponent(trackingOrOrderNumber)}`);
  }
};
