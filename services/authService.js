import { 
  apiRequest, 
  setAuthToken, 
  getAuthToken, 
  setStoredUser, 
  getStoredUser, 
  clearSession, 
  getCartToken 
} from './apiClient.js';

export const authService = {
  // Login with email/username and password
  async login(emailOrUsername, password) {
    const payload = {
      password,
      cartToken: getCartToken()
    };
    if (emailOrUsername.includes('@')) {
      payload.email = emailOrUsername;
    } else {
      payload.username = emailOrUsername;
    }

    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    const token = res.token || res.tokens?.access;
    if (token) {
      setAuthToken(token);
    }
    if (res.user) {
      setStoredUser(res.user);
    }

    return res;
  },

  // Register new customer account
  async register(userData) {
    const payload = {
      ...userData,
      cartToken: getCartToken()
    };

    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    const token = res.token || res.tokens?.access;
    if (token) {
      setAuthToken(token);
    }
    if (res.user) {
      setStoredUser(res.user);
    }

    return res;
  },

  // Get authenticated user profile
  async getProfile() {
    const res = await apiRequest('/auth/profile');
    if (res.user) {
      setStoredUser(res.user);
    }
    return res;
  },

  // Update profile
  async updateProfile(updates) {
    const res = await apiRequest('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
    if (res.user) {
      setStoredUser(res.user);
    }
    return res;
  },

  // Sign out
  logout() {
    clearSession();
  },

  // Check if currently authenticated
  isAuthenticated() {
    return Boolean(getAuthToken());
  },

  // Get locally cached user profile
  getCurrentUser() {
    return getStoredUser();
  }
};
