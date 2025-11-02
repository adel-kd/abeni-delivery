import api from './axios';

export const driverAPI = {
  // Get all drivers (Admin only)
  getAllDrivers: async (params = {}) => {
    const response = await api.get('/drivers', { params });
    return response.data;
  },

  // Create driver (Admin only)
  createDriver: async (driverData) => {
    const response = await api.post('/drivers', driverData);
    return response.data;
  },

  // Update driver (Admin only)
  updateDriver: async (id, driverData) => {
    const response = await api.put(`/drivers/${id}`, driverData);
    return response.data;
  },

  // Delete driver (Admin only)
  deleteDriver: async (id) => {
    const response = await api.delete(`/drivers/${id}`);
    return response.data;
  },

  // Get available orders (Driver)
  getAvailableOrders: async () => {
    const response = await api.get('/drivers/available-orders');
    return response.data;
  },

  // Get driver orders (Driver)
  getDriverOrders: async (params = {}) => {
    const response = await api.get('/drivers/my-orders', { params });
    return response.data;
  },

  // Accept order (Driver)
  acceptOrder: async (id) => {
    const response = await api.post(`/drivers/${id}/accept`);
    return response.data;
  },

  // Get driver analytics (Driver)
  getDriverAnalytics: async () => {
    const response = await api.get('/drivers/analytics');
    return response.data;
  }
};
