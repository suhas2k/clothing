import { apiRequest } from './apiClient.js';

export const catalogService = {
  // Fetch all luxury categories
  async getCategories() {
    return apiRequest('/catalog/categories');
  },

  // Fetch product catalog with optional query filters
  async getProducts(params = {}) {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.gender && params.gender !== 'all') query.append('gender', params.gender);
    if (params.sort) query.append('sort', params.sort);
    if (params.search) query.append('search', params.search);
    if (params.size) query.append('size', params.size);
    if (params.minPrice) query.append('minPrice', params.minPrice);
    if (params.maxPrice) query.append('maxPrice', params.maxPrice);
    if (params.inStock !== undefined) query.append('inStock', params.inStock);
    if (params.isNew) query.append('isNew', 'true');
    if (params.isBestSeller) query.append('isBestSeller', 'true');
    if (params.isFeatured) query.append('isFeatured', 'true');
    if (params.limit) query.append('limit', params.limit);

    const queryString = query.toString();
    const endpoint = queryString ? `/catalog/products?${queryString}` : '/catalog/products';
    return apiRequest(endpoint);
  },

  // Fetch single product by id or slug
  async getProduct(idOrSlug) {
    return apiRequest(`/catalog/products/${idOrSlug}`);
  },

  // Fetch authoritative SKU variants for a product
  async getProductVariants(productId) {
    return apiRequest(`/catalog/products/${productId}/variants`);
  }
};
