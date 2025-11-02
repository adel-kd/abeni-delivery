import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { 
  ShoppingCart, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Home,
  Package,
  Truck,
  Settings,
  BarChart3
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  // Helper to check if user is admin (check both role and isAdmin flag)
  const isAdmin = () => {
    return user?.role === 'admin' || user?.isAdmin === true;
  };

  // Helper to check if user is driver
  const isDriver = () => {
    return user?.role === 'driver';
  };

  // Helper to check if user is customer
  const isCustomer = () => {
    return user?.role === 'customer';
  };

  const getNavLinks = () => {
    if (!isAuthenticated) {
      return [
        { name: 'Login', path: '/login' },
        { name: 'Register', path: '/register' }
      ];
    }

    const links = [];

    // Admin links (admin has all privileges)
    if (isAdmin()) {
      links.push(
        { name: 'Dashboard', path: '/admin/dashboard', icon: BarChart3 },
        { name: 'Shops', path: '/admin/shops', icon: Home },
        { name: 'Items', path: '/admin/items', icon: Package },
        { name: 'Drivers', path: '/admin/drivers', icon: Truck },
        { name: 'Orders', path: '/admin/orders', icon: Settings }
      );
    }

    // Driver links (driver has driver + customer privileges)
    if (isDriver() || isAdmin()) {
      links.push(
        { name: 'Driver Dashboard', path: '/driver/dashboard', icon: BarChart3 },
        { name: 'My Deliveries', path: '/driver/deliveries', icon: Truck }
      );
    }

    // Customer links (customer has only customer privileges, but driver and admin also have them)
    if (isCustomer() || isDriver() || isAdmin()) {
      links.push(
        { name: 'My Orders', path: '/orders', icon: Package },
        { name: 'Favorites', path: '/favorites', icon: User }
      );
    }

    return links;
  };

  const navLinks = getNavLinks();

  return (
    <nav className="bg-black border-b border-secondary-700 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            {!logoError ? (
              <img 
                src="/logo.jpg" 
                alt="Abeni Delivery Logo" 
                className="h-20 w-30"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              </div>
            )}
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`text-white hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium ${
                location.pathname === '/' ? 'text-primary-500 bg-secondary-800' : ''
              }`}
            >
              Home
            </Link>

            {/* Cart link - visible to all authenticated users (customer, driver, admin) */}
            {isAuthenticated && (
              <Link 
                to="/cart" 
                className="relative text-white hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Cart</span>
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Link>
            )}

            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-white hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1 ${
                    location.pathname === link.path ? 'text-primary-500 bg-secondary-800' : ''
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {isAuthenticated && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <User className="w-5 h-5 text-primary-500" />
                  <span className="text-sm text-white">
                    {user.firstname} {user.lastname}
                  </span>
                  <span className="text-xs text-black bg-primary-500 px-2 py-1 rounded-full">
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-white hover:text-red-500 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white hover:text-primary-500 p-2"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-black border-t border-secondary-700">
              <Link
                to="/"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  location.pathname === '/' ? 'text-primary-500 bg-secondary-800' : 'text-white hover:text-primary-500'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>

              {/* Cart link - visible to all authenticated users */}
              {isAuthenticated && (
                <Link
                  to="/cart"
                  className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-primary-500 flex items-center space-x-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>Cart ({itemCount})</span>
                </Link>
              )}

              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`block px-3 py-2 rounded-md text-base font-medium flex items-center space-x-2 ${
                      location.pathname === link.path ? 'text-primary-500 bg-secondary-800' : 'text-white hover:text-primary-500'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {Icon && <Icon className="w-5 h-5" />}
                    <span>{link.name}</span>
                  </Link>
                );
              })}

              {isAuthenticated && (
                <div className="border-t pt-3 mt-3">
                  <div className="px-3 py-2 text-sm text-gray-500">
                    {user.firstname} {user.lastname} ({user.role})
                  </div>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white hover:text-red-500 flex items-center space-x-2"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
