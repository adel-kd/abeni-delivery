import api from './axios';

export const shopAPI = {
  // Get all shops
  getAllShops: async (params = {}) => {
    const response = await api.get('/shops', { params });
    return response.data;
  },

  // Get shop by ID
  getShopById: async (id) => {
    const response = await api.get(`/shops/${id}`);
    return response.data;
  },

  // Create shop (Admin only)
  createShop: async (shopData) => {
    const response = await api.post('/shops', shopData);
    return response.data;
  },

  // Update shop (Admin only)
  updateShop: async (id, shopData) => {
    const response = await api.put(`/shops/${id}`, shopData);
    return response.data;
  },

  // Delete shop (Admin only)
  deleteShop: async (id) => {
    const response = await api.delete(`/shops/${id}`);
    return response.data;
  },

  // Get shop analytics (Admin only)
  getShopAnalytics: async (id) => {
    const response = await api.get(`/shops/${id}/analytics`);
    return response.data;
  }
};
