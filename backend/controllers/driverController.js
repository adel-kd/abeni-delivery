const User = require('../models/User');
const Order = require('../models/Order');
const { validationResult } = require('express-validator');

// Get all drivers (Admin only)
const getAllDrivers = async (req, res) => {
  try {
    const { active } = req.query;
    let filter = { role: 'driver' };
    
    if (active !== undefined) filter.isActive = active === 'true';

    const drivers = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({ drivers });
  } catch (error) {
    console.error('Get drivers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create new driver (Admin only)
const createDriver = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map(err => err.msg).join(', ');
      return res.status(400).json({ 
        message: errorMessages || 'Validation failed',
        errors: errors.array() 
      });
    }

    const { firstname, lastname, username, email, password, phone, vehicle, isActive } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'User with this email or username already exists'
      });
    }

    // Create new driver
    const driver = new User({
      firstname,
      lastname,
      username,
      email,
      password,
      phone,
      vehicle,
      role: 'driver',
      isActive: isActive !== undefined ? isActive : true
    });

    await driver.save();

    res.status(201).json({
      message: 'Driver created successfully',
      driver: {
        id: driver._id,
        firstname: driver.firstname,
        lastname: driver.lastname,
        username: driver.username,
        email: driver.email,
        phone: driver.phone,
        vehicle: driver.vehicle,
        role: driver.role,
        isActive: driver.isActive
      }
    });
  } catch (error) {
    console.error('Create driver error:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        message: `${field} already exists`
      });
    }
    
    // Handle validation errors from mongoose
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message).join(', ');
      return res.status(400).json({
        message: messages || 'Validation failed'
      });
    }
    
    res.status(500).json({ 
      message: error.message || 'Server error while creating driver' 
    });
  }
};

// Update driver (Admin only)
const updateDriver = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const driver = await User.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (driver.role !== 'driver') {
      return res.status(400).json({ message: 'User is not a driver' });
    }

    const { firstname, lastname, username, email, phone, vehicle, isActive } = req.body;

    // Update fields
    if (firstname) driver.firstname = firstname;
    if (lastname) driver.lastname = lastname;
    if (username) driver.username = username;
    if (email) driver.email = email;
    if (phone !== undefined) driver.phone = phone;
    if (vehicle !== undefined) driver.vehicle = vehicle;
    if (isActive !== undefined) driver.isActive = isActive;

    await driver.save();

    res.json({
      message: 'Driver updated successfully',
      driver: {
        id: driver._id,
        firstname: driver.firstname,
        lastname: driver.lastname,
        username: driver.username,
        email: driver.email,
        phone: driver.phone,
        vehicle: driver.vehicle,
        role: driver.role,
        isActive: driver.isActive
      }
    });
  } catch (error) {
    console.error('Update driver error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete driver (Admin only)
const deleteDriver = async (req, res) => {
  try {
    const driver = await User.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (driver.role !== 'driver') {
      return res.status(400).json({ message: 'User is not a driver' });
    }

    // Check if driver has active orders
    const activeOrders = await Order.countDocuments({
      driver: driver._id,
      status: { $in: ['accepted', 'in_transit'] }
    });

    if (activeOrders > 0) {
      return res.status(400).json({
        message: 'Cannot delete driver with active orders'
      });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Driver deleted successfully' });
  } catch (error) {
    console.error('Delete driver error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get available orders for driver
const getAvailableOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 
      status: 'pending',
      driver: null 
    })
      .populate([
        { path: 'user', select: 'firstname lastname phone' },
        { path: 'shop', select: 'name type location' },
        { path: 'items.item', select: 'name price image' }
      ])
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    console.error('Get available orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get driver's orders
const getDriverOrders = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = { driver: req.user.id };
    
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate([
        { path: 'user', select: 'firstname lastname phone location' },
        { path: 'shop', select: 'name type location' },
        { path: 'items.item', select: 'name price image' }
      ])
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    console.error('Get driver orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Accept order (Driver)
const acceptOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'Order is not available' });
    }

    if (order.driver) {
      return res.status(400).json({ message: 'Order already assigned' });
    }

    order.driver = req.user.id;
    order.status = 'accepted';
    await order.save();

    // Populate order data
    await order.populate([
      { path: 'user', select: 'firstname lastname phone location' },
      { path: 'shop', select: 'name type location' },
      { path: 'items.item', select: 'name price image' }
    ]);

    res.json({
      message: 'Order accepted successfully',
      order
    });
  } catch (error) {
    console.error('Accept order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get driver analytics
const getDriverAnalytics = async (req, res) => {
  try {
    const driverId = req.user.id;
    
    // Get total orders
    const totalOrders = await Order.countDocuments({ driver: driverId });
    
    // Get completed orders
    const completedOrders = await Order.countDocuments({ 
      driver: driverId, 
      status: 'delivered' 
    });
    
    // Get pending orders
    const pendingOrders = await Order.countDocuments({ 
      driver: driverId, 
      status: { $in: ['accepted', 'in_transit'] } 
    });

    // Get total earnings
    const earningsResult = await Order.aggregate([
      { $match: { driver: driverId, status: 'delivered' } },
      { $group: { _id: null, totalEarnings: { $sum: '$driverShare' } } }
    ]);

    const totalEarnings = earningsResult.length > 0 ? earningsResult[0].totalEarnings : 0;

    // Get recent orders
    const recentOrders = await Order.find({ driver: driverId })
      .populate('user', 'firstname lastname')
      .populate('shop', 'name type')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      analytics: {
        totalOrders,
        completedOrders,
        pendingOrders,
        totalEarnings
      },
      recentOrders
    });
  } catch (error) {
    console.error('Get driver analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
  getAvailableOrders,
  getDriverOrders,
  acceptOrder,
  getDriverAnalytics
};
