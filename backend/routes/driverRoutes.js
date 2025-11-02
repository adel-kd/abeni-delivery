const express = require('express');
const { body } = require('express-validator');
const { 
  getAllDrivers, 
  createDriver, 
  updateDriver, 
  deleteDriver, 
  getAvailableOrders, 
  getDriverOrders, 
  acceptOrder, 
  getDriverAnalytics 
} = require('../controllers/driverController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const driverValidation = [
  body('firstname').trim().notEmpty().withMessage('First name is required'),
  body('lastname').trim().notEmpty().withMessage('Last name is required'),
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').optional().trim(),
  body('vehicle').optional().trim(),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
];

const updateDriverValidation = [
  body('firstname').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('lastname').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('username').optional().trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').optional().trim(),
  body('vehicle').optional().trim(),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
];

// Admin routes
router.get('/', authMiddleware, roleMiddleware(['admin']), getAllDrivers);
router.post('/', authMiddleware, roleMiddleware(['admin']), driverValidation, createDriver);
router.put('/:id', authMiddleware, roleMiddleware(['admin']), updateDriverValidation, updateDriver);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), deleteDriver);

// Driver routes
router.get('/available-orders', authMiddleware, roleMiddleware(['driver']), getAvailableOrders);
router.get('/my-orders', authMiddleware, roleMiddleware(['driver']), getDriverOrders);
router.post('/:id/accept', authMiddleware, roleMiddleware(['driver']), acceptOrder);
router.get('/analytics', authMiddleware, roleMiddleware(['driver']), getDriverAnalytics);

module.exports = router;
