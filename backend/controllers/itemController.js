const Item = require('../models/Item');
const Shop = require('../models/Shop');
const { validationResult } = require('express-validator');

// Get all items
const getAllItems = async (req, res) => {
  try {
    const { shop, category, available, search } = req.query;
    let filter = {};

    if (shop) filter.shop = shop;
    if (category) filter.category = category;
    if (available !== undefined) filter.available = available === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const items = await Item.find(filter)
      .populate('shop', 'name type location')
      .sort({ createdAt: -1 });
    
    res.json({ items });
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get item by ID
const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('shop', 'name type location');
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.json({ item });
  } catch (error) {
    console.error('Get item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create new item (Admin only)
const createItem = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, category, price, image, shop, weight, stock } = req.body;

    // Verify shop exists
    const shopExists = await Shop.findById(shop);
    if (!shopExists) {
      return res.status(400).json({ message: 'Shop not found' });
    }

    const item = new Item({
      name,
      description,
      category,
      price,
      image,
      shop,
      weight: weight || 1,
      stock: stock || 0
    });

    await item.save();
    
    // Populate shop data
    await item.populate('shop', 'name type location');
    
    res.status(201).json({
      message: 'Item created successfully',
      item
    });
  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update item (Admin only)
const updateItem = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const { name, description, category, price, image, weight, stock, available } = req.body;

    // Update fields
    if (name) item.name = name;
    if (description !== undefined) item.description = description;
    if (category) item.category = category;
    if (price !== undefined) item.price = price;
    if (image !== undefined) item.image = image;
    if (weight !== undefined) item.weight = weight;
    if (stock !== undefined) item.stock = stock;
    if (available !== undefined) item.available = available;

    await item.save();
    
    // Populate shop data
    await item.populate('shop', 'name type location');
    
    res.json({
      message: 'Item updated successfully',
      item
    });
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete item (Admin only)
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get items by shop
const getItemsByShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { category, available } = req.query;
    
    let filter = { shop: shopId };
    if (category) filter.category = category;
    if (available !== undefined) filter.available = available === 'true';

    const items = await Item.find(filter)
      .populate('shop', 'name type location')
      .sort({ createdAt: -1 });
    
    res.json({ items });
  } catch (error) {
    console.error('Get items by shop error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Search items
const searchItems = async (req, res) => {
  try {
    const { q, category, shop, minPrice, maxPrice } = req.query;
    
    let filter = {};
    
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (category) filter.category = category;
    if (shop) filter.shop = shop;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }
    
    filter.available = true; // Only show available items

    const items = await Item.find(filter)
      .populate('shop', 'name type location')
      .sort({ createdAt: -1 });
    
    res.json({ items });
  } catch (error) {
    console.error('Search items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getItemsByShop,
  searchItems
};
