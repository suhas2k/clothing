import { apiRequest, getCartToken, setCartToken } from './apiClient.js';

export const cartService = {
  // Fetch active shopping bag with calculated totals
  async getCart() {
    return apiRequest('/cart');
  },

  // Add line item with variantId and quantity
  async addItem(variantId, quantity = 1) {
    return apiRequest('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ variantId, quantity })
    });
  },

  // Update line item quantity
  async updateItem(itemId, quantity) {
    return apiRequest(`/cart/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity })
    });
  },

  // Remove line item
  async removeItem(itemId) {
    return apiRequest(`/cart/items/${itemId}`, {
      method: 'DELETE'
    });
  },

  // Clear entire shopping bag
  async clearCart() {
    return apiRequest('/cart/clear', {
      method: 'DELETE'
    });
  },

  // Merge guest shopping bag into authenticated customer account
  async mergeGuestCart(guestToken = null) {
    const token = guestToken || getCartToken();
    if (!token) return { success: true };
    return apiRequest('/cart/merge', {
      method: 'POST',
      body: JSON.stringify({ cartToken: token })
    });
  }
};
