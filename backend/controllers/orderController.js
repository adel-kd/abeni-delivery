const Order = require('../models/Order');
const User = require('../models/User');
const Item = require('../models/Item');
const Shop = require('../models/Shop');
const { calculateDeliveryFee, calculateShares } = require('../utils/distanceCalculator');
const { validationResult } = require('express-validator');

// Calculate delivery fee
const calculateDeliveryFeeAPI = async (req, res) => {
  try {
    const { distanceKm, category, weight } = req.body;

    if (!distanceKm || distanceKm <= 0 || !category) {
      return res.status(400).json({ 
        message: 'distanceKm (positive number) and category are required' 
      });
    }

    const deliveryFee = calculateDeliveryFee(distanceKm, category, weight || 1);
    const { driverShare, companyShare } = calculateShares(deliveryFee);

    res.json({
      distance: Math.round(distanceKm * 100) / 100, // Round to 2 decimal places
      deliveryFee,
      driverShare,
      companyShare
    });
  } catch (error) {
    console.error('Calculate delivery fee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create new order
const createOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { shopId, items, customerLocation, deliveryNotes } = req.body;

    // Verify shop exists
    const shop = await Shop.findById(shopId);
    if (!shop) {
      return res.status(400).json({ message: 'Shop not found' });
    }

    // Calculate total and weight
    let total = 0;
    let totalWeight = 0;
    const orderItems = [];

    for (const itemData of items) {
      const item = await Item.findById(itemData.item);
      if (!item) {
        return res.status(400).json({ message: `Item ${itemData.item} not found` });
      }

      if (!item.available) {
        return res.status(400).json({ message: `Item ${item.name} is not available` });
      }

      if (item.stock < itemData.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${item.name}` });
      }

      const itemTotal = item.price * itemData.quantity;
      total += itemTotal;
      totalWeight += item.weight * itemData.quantity;

      orderItems.push({
        item: item._id,
        quantity: itemData.quantity,
        price: item.price
      });
    }

    // Calculate delivery fee
    const distanceKm = customerLocation.distanceKm || 0;
    
    if (distanceKm <= 0) {
      return res.status(400).json({ message: 'Valid distance in km is required' });
    }

    const deliveryFee = calculateDeliveryFee(distanceKm, shop.type, totalWeight);
    const { driverShare, companyShare } = calculateShares(deliveryFee);

    // Create order
    const order = new Order({
      user: req.user.id,
      shop: shopId,
      items: orderItems,
      total,
      deliveryFee,
      driverShare,
      companyShare,
      weight: totalWeight,
      distance: distanceKm,
      customerLocation,
      deliveryNotes
    });

    await order.save();

    // Update item stock
    for (const itemData of items) {
      await Item.findByIdAndUpdate(itemData.item, {
        $inc: { stock: -itemData.quantity }
      });
    }

    // Populate order data
    await order.populate([
      { path: 'user', select: 'firstname lastname phone' },
      { path: 'shop', select: 'name type location' },
      { path: 'items.item', select: 'name price image' }
    ]);

    res.status(201).json({
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user orders
const getUserOrders = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = { user: req.user.id };
    
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate([
        { path: 'shop', select: 'name type location' },
        { path: 'driver', select: 'firstname lastname phone' },
        { path: 'items.item', select: 'name price image' }
      ])
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get order by ID
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate([
        { path: 'user', select: 'firstname lastname phone location' },
        { path: 'driver', select: 'firstname lastname phone' },
        { path: 'shop', select: 'name type location phone' },
        { path: 'items.item', select: 'name price image description' }
      ]);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user has access to this order
    if (req.user.role === 'customer' && order.user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.user.role === 'driver' && order.driver && order.driver._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update order status (Admin/Driver)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check permissions
    if (req.user.role === 'driver' && order.driver && order.driver.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Validate status transition
    const validTransitions = {
      pending: ['accepted', 'cancelled'],
      accepted: ['in_transit', 'cancelled'],
      in_transit: ['delivered', 'cancelled'],
      delivered: [],
      cancelled: []
    };

    if (!validTransitions[order.status].includes(status)) {
      return res.status(400).json({ 
        message: `Cannot change status from ${order.status} to ${status}` 
      });
    }

    order.status = status;

    // Set driver when accepting order
    if (status === 'accepted' && req.user.role === 'driver') {
      order.driver = req.user.id;
    }

    // Set delivery time when delivered
    if (status === 'delivered') {
      order.actualDeliveryTime = new Date();
      
      // Add points to customer
      await User.findByIdAndUpdate(order.user, {
        $inc: { points: order.pointsEarned }
      });
    }

    await order.save();

    // Populate order data
    await order.populate([
      { path: 'user', select: 'firstname lastname phone' },
      { path: 'driver', select: 'firstname lastname phone' },
      { path: 'shop', select: 'name type location' },
      { path: 'items.item', select: 'name price image' }
    ]);

    res.json({
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all orders (Admin)
const getAllOrders = async (req, res) => {
  try {
    const { status, shop, driver, page = 1, limit = 10 } = req.query;
    let filter = {};

    if (status) filter.status = status;
    if (shop) filter.shop = shop;
    if (driver) filter.driver = driver;

    const orders = await Order.find(filter)
      .populate([
        { path: 'user', select: 'firstname lastname phone' },
        { path: 'driver', select: 'firstname lastname phone' },
        { path: 'shop', select: 'name type location' },
        { path: 'items.item', select: 'name price image' }
      ])
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(filter);

    res.json({
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Cancel order (Customer)
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ 
        message: 'Cannot cancel order that is not pending' 
      });
    }

    order.status = 'cancelled';
    await order.save();

    // Restore item stock
    for (const itemData of order.items) {
      await Item.findByIdAndUpdate(itemData.item, {
        $inc: { stock: itemData.quantity }
      });
    }

    res.json({ message: 'Order cancelled successfully' });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  calculateDeliveryFeeAPI,
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
  cancelOrder
};
