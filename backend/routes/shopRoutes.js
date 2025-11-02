const express = require('express');
const { body } = require('express-validator');
const { 
  getAllShops, 
  getShopById, 
  createShop, 
  updateShop, 
  deleteShop, 
  getShopAnalytics 
} = require('../controllers/shopController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const shopValidation = [
  body('name').trim().notEmpty().withMessage('Shop name is required'),
  body('type').isIn(['restaurant', 'clothing', 'electronics']).withMessage('Invalid shop type'),
  body('location.lat').isNumeric().withMessage('Valid latitude is required'),
  body('location.lng').isNumeric().withMessage('Valid longitude is required'),
  body('location.address').trim().notEmpty().withMessage('Address is required'),
  body('description').optional().trim(),
  body('phone').optional().trim(),
  body('image').optional().trim()
];

// Public routes
router.get('/', getAllShops);
router.get('/:id', getShopById);

// Admin routes
router.post('/', authMiddleware, roleMiddleware(['admin']), shopValidation, createShop);
router.put('/:id', authMiddleware, roleMiddleware(['admin']), shopValidation, updateShop);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), deleteShop);
router.get('/:id/analytics', authMiddleware, roleMiddleware(['admin']), getShopAnalytics);

module.exports = router;
