import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { itemAPI } from '../api';
import { Heart, ShoppingCart, Star, MapPin, Package } from 'lucide-react';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

const Favorites = () => {
  const { addItem } = useCart();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      // For now, we'll simulate favorites by getting some items
      // In a real app, you'd have a favorites API endpoint
      const response = await itemAPI.getAllItems({ available: true });
      // Simulate favorites by taking first 6 items
      setFavorites(response.items.slice(0, 6));
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item) => {
    addItem({
      id: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
      shop: item.shop
    });
    toast.success(`${item.name} added to cart!`);
  };

  const handleRemoveFavorite = (itemId) => {
    setFavorites(favorites.filter(item => item._id !== itemId));
    toast.success('Removed from favorites');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Favorites</h1>
          <p className="text-gray-600 mt-2">Your saved items for quick reordering</p>
        </div>

        {/* Favorites Grid */}
        {favorites.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
            <p className="text-gray-500">Start adding items to your favorites for quick reordering</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favorites.map((item) => (
              <div key={item._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden">
                {/* Image */}
                <div className="aspect-w-16 aspect-h-9 bg-gray-200 relative">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                      <Package className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  
                  {/* Remove from favorites button */}
                  <button
                    onClick={() => handleRemoveFavorite(item._id)}
                    className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-4">
                  {/* Shop Info */}
                  <div className="flex items-center text-sm text-gray-500 mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="truncate">{item.shop?.name}</span>
                  </div>

                  {/* Item Name */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {item.name}
                  </h3>

                  {/* Description */}
                  {item.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {item.description}
                    </p>
                  )}

                  {/* Price and Rating */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <span className="text-2xl font-bold text-primary-600">
                        {item.price.toFixed(2)} ETB
                      </span>
                    </div>
                    
                    {item.rating > 0 && (
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600 ml-1">{item.rating}</span>
                      </div>
                    )}
                  </div>

                  {/* Stock Status */}
                  <div className="mb-4">
                    {item.stock > 0 ? (
                      <span className="text-sm text-green-600 font-medium">
                        In Stock ({item.stock} available)
                      </span>
                    ) : (
                      <span className="text-sm text-red-600 font-medium">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    onClick={() => handleAddToCart(item)}
                    disabled={item.stock === 0 || !item.available}
                    className={`w-full flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-colors ${
                      item.stock === 0 || !item.available
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-primary-600 hover:bg-primary-700 text-white'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {item.stock === 0 || !item.available ? 'Unavailable' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {favorites.length > 0 && (
          <div className="mt-8 text-center">
            <p className="text-gray-600 mb-4">
              Want to add more items to your favorites?
            </p>
            <button
              onClick={() => window.location.href = '/'}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Browse All Items
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
