import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Helper function to check if user is admin (check both role and isAdmin flag)
const isAdmin = (user) => {
  if (!user) return false;
  return user.role === 'admin' || user.isAdmin === true;
};

// Helper function to check if user is driver
const isDriver = (user) => {
  if (!user) return false;
  return user.role === 'driver';
};

// Helper function to check if user is customer
const isCustomer = (user) => {
  if (!user) return false;
  return user.role === 'customer';
};

// Helper function to check if user has access to a role based on hierarchy
// Hierarchy: admin > driver > customer
const hasRoleAccess = (user, requiredRole) => {
  if (!user) return false;
  
  // Admin has access to everything
  if (isAdmin(user)) return true;
  
  // Driver has access to driver and customer routes
  if (isDriver(user)) {
    return requiredRole === 'driver' || requiredRole === 'customer';
  }
  
  // Customer only has access to customer routes
  if (isCustomer(user)) {
    return requiredRole === 'customer';
  }
  
  return false;
};

// Helper function to check if user has access to any of the allowed roles
const hasAnyRoleAccess = (user, allowedRoles) => {
  if (allowedRoles.length === 0) return true;
  return allowedRoles.some(role => hasRoleAccess(user, role));
};

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !hasAnyRoleAccess(user, allowedRoles)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
