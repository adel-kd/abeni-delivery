const express = require('express');
const { body } = require('express-validator');
const { 
  calculateDeliveryFeeAPI,
  createOrder, 
  getUserOrders, 
  getOrderById, 
  updateOrderStatus, 
  getAllOrders, 
  cancelOrder 
} = require('../controllers/orderController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const deliveryFeeValidation = [
  body('distanceKm').isFloat({ min: 0.1 }).withMessage('Valid distance in km is required'),
  body('category').isIn(['restaurant', 'clothing', 'electronics']).withMessage('Invalid category'),
  body('weight').optional().isNumeric().isFloat({ min: 0 }).withMessage('Weight must be a positive number')
];

const createOrderValidation = [
  body('shopId').isMongoId().withMessage('Valid shop ID is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.item').isMongoId().withMessage('Valid item ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('customerLocation.address').trim().notEmpty().withMessage('Customer address is required'),
  body('customerLocation.distanceKm').isFloat({ min: 0.1 }).withMessage('Valid distance in km is required'),
  body('deliveryNotes').optional().trim()
];

const updateStatusValidation = [
  body('status').isIn(['pending', 'accepted', 'in_transit', 'delivered', 'cancelled'])
    .withMessage('Invalid status')
];

// Public routes
router.post('/calculate-delivery-fee', deliveryFeeValidation, calculateDeliveryFeeAPI);

// Customer routes
router.post('/', authMiddleware, roleMiddleware(['customer']), createOrderValidation, createOrder);
router.get('/my-orders', authMiddleware, roleMiddleware(['customer']), getUserOrders);
router.get('/:id', authMiddleware, getOrderById);
router.put('/:id/cancel', authMiddleware, roleMiddleware(['customer']), cancelOrder);

// Admin routes
router.get('/', authMiddleware, roleMiddleware(['admin']), getAllOrders);
router.put('/:id/status', authMiddleware, roleMiddleware(['admin', 'driver']), updateStatusValidation, updateOrderStatus);

module.exports = router;
