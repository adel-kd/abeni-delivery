const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const roleMiddleware = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userRole = req.user.role;
    const userIsAdmin = req.user.role === 'admin' || req.user.isAdmin === true;
    
    // Helper to check if user has access based on hierarchical privileges
    // Hierarchy: admin > driver > customer
    const hasAccess = () => {
      // Admin has access to everything
      if (userIsAdmin) return true;
      
      // Check if user's role is directly in the allowed roles
      if (roles.includes(userRole)) return true;
      
      // Driver has access to customer routes (in addition to driver routes checked above)
      if (userRole === 'driver' && roles.includes('customer')) {
        return true;
      }
      
      // Customer only has access to customer routes (already checked above)
      return false;
    };
    
    if (!hasAccess()) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
    }

    next();
  };
};

module.exports = { authMiddleware, roleMiddleware };
