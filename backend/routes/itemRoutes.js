const express = require('express');
const { body } = require('express-validator');
const { 
  getAllItems, 
  getItemById, 
  createItem, 
  updateItem, 
  deleteItem, 
  getItemsByShop, 
  searchItems 
} = require('../controllers/itemController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const itemValidation = [
  body('name').trim().notEmpty().withMessage('Item name is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('price').isNumeric().isFloat({ min: 0 }).withMessage('Valid price is required'),
  body('shop').isMongoId().withMessage('Valid shop ID is required'),
  body('weight').optional().isNumeric().isFloat({ min: 0 }).withMessage('Weight must be a positive number'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('description').optional().trim(),
  body('image').optional().trim()
];

// Public routes
router.get('/', getAllItems);
router.get('/search', searchItems);
router.get('/:id', getItemById);
router.get('/shop/:shopId', getItemsByShop);

// Admin routes
router.post('/', authMiddleware, roleMiddleware(['admin']), itemValidation, createItem);
router.put('/:id', authMiddleware, roleMiddleware(['admin']), itemValidation, updateItem);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), deleteItem);

module.exports = router;
