import api from './axios';

export const itemAPI = {
  // Get all items
  getAllItems: async (params = {}) => {
    const response = await api.get('/items', { params });
    return response.data;
  },

  // Get item by ID
  getItemById: async (id) => {
    const response = await api.get(`/items/${id}`);
    return response.data;
  },

  // Search items
  searchItems: async (params = {}) => {
    const response = await api.get('/items/search', { params });
    return response.data;
  },

  // Get items by shop
  getItemsByShop: async (shopId, params = {}) => {
    const response = await api.get(`/items/shop/${shopId}`, { params });
    return response.data;
  },

  // Create item (Admin only)
  createItem: async (itemData) => {
    const response = await api.post('/items', itemData);
    return response.data;
  },

  // Update item (Admin only)
  updateItem: async (id, itemData) => {
    const response = await api.put(`/items/${id}`, itemData);
    return response.data;
  },

  // Delete item (Admin only)
  deleteItem: async (id) => {
    const response = await api.delete(`/items/${id}`);
    return response.data;
  }
};
