// PotHub API Client — Backend Integration
// Connects frontend to Node.js/Express/PostgreSQL backend
(function() {
  'use strict';

  window.PotHub = window.PotHub || {};
  const API = window.PotHub.API = {};

  // Backend URL — change this for production
  const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000/api' 
    : 'https://your-api-domain.com/api';

  // ========== CORE REQUEST ==========
  API.request = async function(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Attach auth token
    const token = localStorage.getItem('pothub_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      // Auto-refresh token on expiry
      if (response.status === 401 && data.message?.includes('expired')) {
        const refreshed = await API.refreshToken();
        if (refreshed) {
          return API.request(endpoint, options);
        }
      }

      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  };

  // ========== AUTH ==========
  API.register = async function(userData) {
    const res = await API.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    if (res.success) {
      localStorage.setItem('pothub_access_token', res.data.accessToken);
      localStorage.setItem('pothub_refresh_token', res.data.refreshToken);
      localStorage.setItem('pothub_user', JSON.stringify(res.data.user));
    }
    return res;
  };

  API.login = async function(credentials) {
    const res = await API.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    if (res.success) {
      localStorage.setItem('pothub_access_token', res.data.accessToken);
      localStorage.setItem('pothub_refresh_token', res.data.refreshToken);
      localStorage.setItem('pothub_user', JSON.stringify(res.data.user));
    }
    return res;
  };

  API.logout = async function() {
    const refreshToken = localStorage.getItem('pothub_refresh_token');
    try {
      await API.request('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken })
      });
    } catch {}
    localStorage.removeItem('pothub_access_token');
    localStorage.removeItem('pothub_refresh_token');
    localStorage.removeItem('pothub_user');
    window.location.href = 'index.html';
  };

  API.refreshToken = async function() {
    const refreshToken = localStorage.getItem('pothub_refresh_token');
    if (!refreshToken) return false;
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('pothub_access_token', data.data.accessToken);
        localStorage.setItem('pothub_refresh_token', data.data.refreshToken);
        return true;
      }
    } catch {}
    API.logout();
    return false;
  };

  API.getMe = async function() {
    return API.request('/auth/me');
  };

  API.updateProfile = async function(data) {
    return API.request('/auth/profile', { method: 'PATCH', body: JSON.stringify(data) });
  };

  // ========== PRODUCTS ==========
  API.getProducts = async function(filters = {}) {
    const params = new URLSearchParams(filters).toString();
    return API.request(`/products?${params}`);
  };

  API.getProductBySlug = async function(slug) {
    return API.request(`/products/${slug}`);
  };

  API.getFeaturedProducts = async function() {
    return API.request('/products/featured');
  };

  API.searchProducts = async function(query) {
    return API.request(`/products/search?q=${encodeURIComponent(query)}`);
  };

  // ========== CATEGORIES ==========
  API.getCategories = async function() {
    return API.request('/categories');
  };

  // ========== CART ==========
  API.getCart = async function() {
    return API.request('/cart');
  };

  API.addToCart = async function(productId, quantity = 1) {
    return API.request('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity })
    });
  };

  API.updateCartItem = async function(itemId, quantity) {
    return API.request(`/cart/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity })
    });
  };

  API.removeFromCart = async function(itemId) {
    return API.request(`/cart/${itemId}`, { method: 'DELETE' });
  };

  API.clearCart = async function() {
    return API.request('/cart', { method: 'DELETE' });
  };

  // ========== ORDERS ==========
  API.createOrder = async function(orderData) {
    return API.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  };

  API.getMyOrders = async function() {
    return API.request('/orders/my-orders');
  };

  API.getOrderById = async function(id) {
    return API.request(`/orders/${id}`);
  };

  // ========== ADMIN ==========
  API.getAllUsers = async function() {
    return API.request('/users');
  };

  API.createProduct = async function(data) {
    return API.request('/products', { method: 'POST', body: JSON.stringify(data) });
  };

  API.updateProduct = async function(id, data) {
    return API.request(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  };

  API.deleteProduct = async function(id) {
    return API.request(`/products/${id}`, { method: 'DELETE' });
  };

  API.uploadImage = async function(file) {
    const formData = new FormData();
    formData.append('image', file);
    const token = localStorage.getItem('pothub_access_token');
    const res = await fetch(`${API_BASE_URL}/upload/image`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    return res.json();
  };
})();
