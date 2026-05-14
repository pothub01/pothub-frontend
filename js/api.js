// PotHub API Client — Backend Integration
const API_BASE_URL = 'http://localhost:5000/api';

class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (response.status === 401 && data.message?.includes('expired')) {
        const refreshed = await this.refreshToken();
        if (refreshed) {
          return this.request(endpoint, options);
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
  }

  async refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      this.logout();
      return false;
    }

    try {
      const res = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        return true;
      }
    } catch {
      this.logout();
    }
    return false;
  }

  // ========== AUTH ==========
  async register(userData) {
    return this.request('/auth/register', { method: 'POST', body: JSON.stringify(userData) });
  }

  async login(credentials) {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
  }

  async logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      await this.request('/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) });
    } catch {}
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('pothub_user');
    window.location.href = 'login.html';
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async updateProfile(data) {
    return this.request('/auth/profile', { method: 'PATCH', body: JSON.stringify(data) });
  }

  // ========== PRODUCTS ==========
  async getProducts(filters = {}) {
    const params = new URLSearchParams(filters).toString();
    return this.request(`/products?${params}`);
  }

  async getProductBySlug(slug) {
    return this.request(`/products/${slug}`);
  }

  async searchProducts(query) {
    return this.request(`/products/search?q=${encodeURIComponent(query)}`);
  }

  async getFeaturedProducts() {
    return this.request('/products/featured');
  }

  // ========== CATEGORIES ==========
  async getCategories() {
    return this.request('/categories');
  }

  async getCategoryBySlug(slug) {
    return this.request(`/categories/${slug}`);
  }

  // ========== CART ==========
  async getCart() {
    return this.request('/cart');
  }

  async addToCart(productId, quantity = 1) {
    return this.request('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) });
  }

  async updateCartItem(itemId, quantity) {
    return this.request(`/cart/${itemId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) });
  }

  async removeFromCart(itemId) {
    return this.request(`/cart/${itemId}`, { method: 'DELETE' });
  }

  async clearCart() {
    return this.request('/cart', { method: 'DELETE' });
  }

  // ========== ORDERS ==========
  async createOrder(orderData) {
    return this.request('/orders', { method: 'POST', body: JSON.stringify(orderData) });
  }

  async getMyOrders() {
    return this.request('/orders/my-orders');
  }

  async getOrderById(id) {
    return this.request(`/orders/${id}`);
  }
}

const api = new ApiClient();
