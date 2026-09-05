/**
 * B-UNIQ Clothing — Central API Client
 * Manages HTTP communication with the MERN backend (Node.js, Express, MongoDB)
 * Handles JWT token injection, Cart token persistence, and standardized error normalization.
 */

const API_BASE_URL = (typeof window !== 'undefined' && window.__API_BASE_URL__) 
  ? window.__API_BASE_URL__ 
  : 'http://localhost:5000/api';

const TOKEN_KEY = 'buniq_jwt_token';
const USER_KEY = 'buniq_user_profile';
const CART_TOKEN_KEY = 'buniq_cart_token';

// Helper to get or generate cart token for guest/user sessions
export function getCartToken() {
  if (typeof window === 'undefined') return '';
  let token = localStorage.getItem(CART_TOKEN_KEY);
  if (!token) {
    token = (typeof crypto !== 'undefined' && crypto.randomUUID) 
      ? crypto.randomUUID() 
      : 'guest_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
    localStorage.setItem(CART_TOKEN_KEY, token);
  }
  return token;
}

export function setCartToken(token) {
  if (typeof window !== 'undefined' && token) {
    localStorage.setItem(CART_TOKEN_KEY, token);
  }
}

// Token management
export function getAuthToken() {
  return typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
}

export function setAuthToken(token) {
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem(USER_KEY);
  try {
    return user ? JSON.parse(user) : null;
  } catch (e) {
    return null;
  }
}

export function setStoredUser(user) {
  if (typeof window !== 'undefined') {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }
}

export function clearSession() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

// Core Fetch Wrapper
export async function apiRequest(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    'x-cart-token': getCartToken(),
    ...(options.headers || {})
  };

  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(url, config);
    
    // Extract new cart token from headers if server issued one
    const newCartToken = response.headers.get('x-cart-token');
    if (newCartToken) {
      setCartToken(newCartToken);
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Handle 401 Unauthorized (token expired)
      if (response.status === 401 && token) {
        clearSession();
      }

      const errorMessage = data.detail || data.message || `Request failed with status ${response.status}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.status) throw error;
    // Network or connection failure
    const netError = new Error('Unable to connect to B-UNIQ Atelier Server. Please ensure backend is active.');
    netError.status = 0;
    netError.originalError = error;
    throw netError;
  }
}
