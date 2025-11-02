const Order = require('../models/Order');
const User = require('../models/User');
const Shop = require('../models/Shop');
const Item = require('../models/Item');

// Get admin dashboard analytics
const getAdminAnalytics = async (req, res) => {
  try {
    // Total orders
    const totalOrders = await Order.countDocuments();
    
    // Total revenue
    const revenueResult = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Company earnings
    const companyEarningsResult = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, totalEarnings: { $sum: '$companyShare' } } }
    ]);
    const companyEarnings = companyEarningsResult.length > 0 ? companyEarningsResult[0].totalEarnings : 0;

    // Driver earnings
    const driverEarningsResult = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, totalEarnings: { $sum: '$driverShare' } } }
    ]);
    const driverEarnings = driverEarningsResult.length > 0 ? driverEarningsResult[0].totalEarnings : 0;

    // Total customers
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    
    // Total drivers
    const totalDrivers = await User.countDocuments({ role: 'driver' });
    
    // Total shops
    const totalShops = await Shop.countDocuments();

    // Top 3 drivers by deliveries
    const topDrivers = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { 
        _id: '$driver', 
        totalDeliveries: { $sum: 1 },
        totalEarnings: { $sum: '$driverShare' }
      }},
      { $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'driver'
      }},
      { $unwind: '$driver' },
      { $project: {
        driverName: { $concat: ['$driver.firstname', ' ', '$driver.lastname'] },
        totalDeliveries: 1,
        totalEarnings: 1
      }},
      { $sort: { totalDeliveries: -1 } },
      { $limit: 3 }
    ]);

    // Top 3 shops by orders
    const topShops = await Order.aggregate([
      { $group: { 
        _id: '$shop', 
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$total' }
      }},
      { $lookup: {
        from: 'shops',
        localField: '_id',
        foreignField: '_id',
        as: 'shop'
      }},
      { $unwind: '$shop' },
      { $project: {
        shopName: '$shop.name',
        shopType: '$shop.type',
        totalOrders: 1,
        totalRevenue: 1
      }},
      { $sort: { totalOrders: -1 } },
      { $limit: 3 }
    ]);

    // Monthly revenue for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Order.aggregate([
      { 
        $match: { 
          status: 'delivered',
          createdAt: { $gte: sixMonthsAgo }
        } 
      },
      { 
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Orders by status
    const ordersByStatus = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      overview: {
        totalOrders,
        totalRevenue,
        companyEarnings,
        driverEarnings,
        totalCustomers,
        totalDrivers,
        totalShops
      },
      topDrivers,
      topShops,
      monthlyRevenue,
      ordersByStatus
    });
  } catch (error) {
    console.error('Get admin analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get shop analytics
const getShopAnalytics = async (req, res) => {
  try {
    const shopId = req.params.shopId;
    
    // Verify shop exists
    const shop = await Shop.findById(shopId);
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    // Shop orders
    const totalOrders = await Order.countDocuments({ shop: shopId });
    const completedOrders = await Order.countDocuments({ 
      shop: shopId, 
      status: 'delivered' 
    });

    // Shop revenue
    const revenueResult = await Order.aggregate([
      { $match: { shop: shopId, status: 'delivered' } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Shop items
    const totalItems = await Item.countDocuments({ shop: shopId });
    const availableItems = await Item.countDocuments({ 
      shop: shopId, 
      available: true 
    });

    // Recent orders
    const recentOrders = await Order.find({ shop: shopId })
      .populate('user', 'firstname lastname')
      .populate('driver', 'firstname lastname')
      .sort({ createdAt: -1 })
      .limit(10);

    // Orders by status for this shop
    const ordersByStatus = await Order.aggregate([
      { $match: { shop: shopId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      shop: {
        id: shop._id,
        name: shop.name,
        type: shop.type,
        totalOrders: shop.totalOrders,
        rating: shop.rating
      },
      analytics: {
        totalOrders,
        completedOrders,
        totalRevenue,
        totalItems,
        availableItems,
        ordersByStatus
      },
      recentOrders
    });
  } catch (error) {
    console.error('Get shop analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get customer analytics
const getCustomerAnalytics = async (req, res) => {
  try {
    const customerId = req.user.id;
    
    // Customer orders
    const totalOrders = await Order.countDocuments({ user: customerId });
    const completedOrders = await Order.countDocuments({ 
      user: customerId, 
      status: 'delivered' 
    });
    const pendingOrders = await Order.countDocuments({ 
      user: customerId, 
      status: { $in: ['pending', 'accepted', 'in_transit'] } 
    });

    // Total spent
    const spentResult = await Order.aggregate([
      { $match: { user: customerId, status: 'delivered' } },
      { $group: { _id: null, totalSpent: { $sum: '$total' } } }
    ]);
    const totalSpent = spentResult.length > 0 ? spentResult[0].totalSpent : 0;

    // Points earned
    const pointsResult = await Order.aggregate([
      { $match: { user: customerId, status: 'delivered' } },
      { $group: { _id: null, totalPoints: { $sum: '$pointsEarned' } } }
    ]);
    const totalPointsEarned = pointsResult.length > 0 ? pointsResult[0].totalPoints : 0;

    // Recent orders
    const recentOrders = await Order.find({ user: customerId })
      .populate('shop', 'name type')
      .populate('driver', 'firstname lastname')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      analytics: {
        totalOrders,
        completedOrders,
        pendingOrders,
        totalSpent,
        totalPointsEarned
      },
      recentOrders
    });
  } catch (error) {
    console.error('Get customer analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAdminAnalytics,
  getShopAnalytics,
  getCustomerAnalytics
};
