import api from './axios';

export const analyticsAPI = {
  // Get admin analytics
  getAdminAnalytics: async () => {
    const response = await api.get('/analytics/admin');
    return response.data;
  },

  // Get shop analytics
  getShopAnalytics: async (shopId) => {
    const response = await api.get(`/analytics/shop/${shopId}`);
    return response.data;
  },

  // Get customer analytics
  getCustomerAnalytics: async () => {
    const response = await api.get('/analytics/customer');
    return response.data;
  }
};
