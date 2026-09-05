import { apiRequest } from './apiClient.js';

export const reviewService = {
  // Submit product review
  async submitReview(productId, reviewData) {
    return apiRequest(`/catalog/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });
  }
};

export const wishlistService = {
  // Get customer wishlist
  async getWishlist() {
    return apiRequest('/wishlist');
  },

  // Toggle product in/out of wishlist
  async toggleWishlist(productId) {
    return apiRequest('/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId })
    });
  },

  // Remove specific item from wishlist
  async removeWishlistItem(productId) {
    return apiRequest(`/wishlist/${productId}`, {
      method: 'DELETE'
    });
  }
};
