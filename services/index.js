import { apiRequest, getAuthToken, setAuthToken, clearSession, getCartToken, setCartToken, getStoredUser, setStoredUser } from './apiClient.js';
import { catalogService } from './catalogService.js';
import { cartService } from './cartService.js';
import { authService } from './authService.js';
import { orderService } from './orderService.js';
import { reviewService, wishlistService } from './reviewService.js';

export {
  apiRequest,
  getAuthToken,
  setAuthToken,
  clearSession,
  getCartToken,
  setCartToken,
  getStoredUser,
  setStoredUser,
  catalogService,
  cartService,
  authService,
  orderService,
  reviewService,
  wishlistService
};

// Global window attachment for instant consumption across script/Babel contexts
if (typeof window !== 'undefined') {
  window.BUniqAPI = {
    apiClient: { apiRequest, getAuthToken, setAuthToken, clearSession, getCartToken, setCartToken, getStoredUser, setStoredUser },
    catalog: catalogService,
    cart: cartService,
    auth: authService,
    orders: orderService,
    reviews: reviewService,
    wishlist: wishlistService
  };
}
