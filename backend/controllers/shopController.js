const Shop = require('../models/Shop');
const Item = require('../models/Item');
const { validationResult } = require('express-validator');

// Get all shops
const getAllShops = async (req, res) => {
  try {
    const { type, active } = req.query;
    let filter = {};

    if (type) filter.type = type;
    if (active !== undefined) filter.active = active === 'true';

    const shops = await Shop.find(filter).sort({ createdAt: -1 });
    res.json({ shops });
  } catch (error) {
    console.error('Get shops error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get shop by ID
const getShopById = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }
    res.json({ shop });
  } catch (error) {
    console.error('Get shop error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create new shop (Admin only)
const createShop = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, type, location, description, phone, image } = req.body;

    const shop = new Shop({
      name,
      type,
      location,
      description,
      phone,
      image
    });

    await shop.save();
    res.status(201).json({
      message: 'Shop created successfully',
      shop
    });
  } catch (error) {
    console.error('Create shop error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update shop (Admin only)
const updateShop = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    const { name, type, location, description, phone, image, active } = req.body;

    // Update fields
    if (name) shop.name = name;
    if (type) shop.type = type;
    if (location) shop.location = location;
    if (description !== undefined) shop.description = description;
    if (phone !== undefined) shop.phone = phone;
    if (image !== undefined) shop.image = image;
    if (active !== undefined) shop.active = active;

    await shop.save();
    res.json({
      message: 'Shop updated successfully',
      shop
    });
  } catch (error) {
    console.error('Update shop error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete shop (Admin only)
const deleteShop = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    // Delete all items in this shop
    await Item.deleteMany({ shop: shop._id });

    await Shop.findByIdAndDelete(req.params.id);
    res.json({ message: 'Shop deleted successfully' });
  } catch (error) {
    console.error('Delete shop error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get shop analytics
const getShopAnalytics = async (req, res) => {
  try {
    const shopId = req.params.id;
    
    const shop = await Shop.findById(shopId);
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    // Get total items
    const totalItems = await Item.countDocuments({ shop: shopId });
    
    // Get available items
    const availableItems = await Item.countDocuments({ 
      shop: shopId, 
      available: true 
    });

    // Get total orders for this shop
    const Order = require('../models/Order');
    const totalOrders = await Order.countDocuments({ shop: shopId });
    
    // Get recent orders
    const recentOrders = await Order.find({ shop: shopId })
      .populate('user', 'firstname lastname')
      .populate('driver', 'firstname lastname')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      shop: {
        id: shop._id,
        name: shop.name,
        type: shop.type,
        totalOrders: shop.totalOrders,
        rating: shop.rating
      },
      analytics: {
        totalItems,
        availableItems,
        totalOrders,
        recentOrders
      }
    });
  } catch (error) {
    console.error('Get shop analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllShops,
  getShopById,
  createShop,
  updateShop,
  deleteShop,
  getShopAnalytics
};
