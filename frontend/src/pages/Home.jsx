import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { shopAPI, itemAPI } from '../api';
import { Search, ShoppingCart, Star, MapPin, Clock, Package } from 'lucide-react';
import Navbar from '../components/Navbar';
import FoodCard from '../components/FoodCard';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const [shops, setShops] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedShop, setSelectedShop] = useState('all');

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'food', name: 'Food' },
    { id: 'clothing', name: 'Clothing' },
    { id: 'electronics', name: 'Electronics' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [shopsResponse, itemsResponse] = await Promise.all([
        shopAPI.getAllShops({ active: true }),
        itemAPI.getAllItems({ available: true })
      ]);
      
      setShops(shopsResponse.shops);
      setItems(itemsResponse.items);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchData();
      return;
    }

    try {
      setLoading(true);
      const response = await itemAPI.searchItems({ 
        q: searchTerm,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        shop: selectedShop !== 'all' ? selectedShop : undefined
      });
      setItems(response.items);
    } catch (error) {
      console.error('Error searching items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    setSelectedShop('all');
    if (category === 'all') {
      fetchData();
    } else {
      filterItems(category, 'all');
    }
  };

  const handleShopFilter = (shopId) => {
    setSelectedShop(shopId);
    filterItems(selectedCategory, shopId);
  };

  const filterItems = async (category, shopId) => {
    try {
      setLoading(true);
      const params = { available: true };
      if (category !== 'all') params.category = category;
      if (shopId !== 'all') params.shop = shopId;
      
      const response = await itemAPI.getAllItems(params);
      setItems(response.items);
    } catch (error) {
      console.error('Error filtering items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item) => {
    if (!isAuthenticated) {
      // Redirect to login
      window.location.href = '/login';
      return;
    }
    addItem(item);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Welcome to Abeni Delivery
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              Get anything delivered to your dorm or cafeteria at Hawassa University
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search for food, clothing, electronics..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-300"
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="bg-primary-700 hover:bg-primary-800 px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Filters */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Categories</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryFilter(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Shop Filters */}
        {shops.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Shops</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleShopFilter('all')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedShop === 'all'
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                }`}
              >
                All Shops
              </button>
              {shops.map((shop) => (
                <button
                  key={shop._id}
                  onClick={() => handleShopFilter(shop._id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedShop === shop._id
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                  }`}
                >
                  {shop.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Items Grid */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {searchTerm ? `Search Results for "${searchTerm}"` : 'Available Items'}
            </h2>
            <span className="text-gray-500">{items.length} items found</span>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((item) => (
                <FoodCard
                  key={item._id}
                  item={item}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </div>

        {/* CTA Section */}
        {!isAuthenticated && (
          <div className="bg-primary-50 rounded-lg p-8 text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to start ordering?
            </h3>
            <p className="text-gray-600 mb-6">
              Join thousands of students who use Abeni Delivery for their daily needs
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Create Account
              </Link>
              <Link
                to="/login"
                className="bg-white hover:bg-gray-50 text-primary-600 border border-primary-600 px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
