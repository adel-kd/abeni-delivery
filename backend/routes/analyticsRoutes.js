const express = require('express');
const { 
  getAdminAnalytics, 
  getShopAnalytics, 
  getCustomerAnalytics 
} = require('../controllers/analyticsController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin analytics
router.get('/admin', authMiddleware, roleMiddleware(['admin']), getAdminAnalytics);

// Shop analytics
router.get('/shop/:shopId', authMiddleware, roleMiddleware(['admin']), getShopAnalytics);

// Customer analytics
router.get('/customer', authMiddleware, roleMiddleware(['customer']), getCustomerAnalytics);

module.exports = router;
