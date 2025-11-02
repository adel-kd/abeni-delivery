import React from 'react';
import { ShoppingCart, Star, MapPin, Package } from 'lucide-react';

const FoodCard = ({ item, onAddToCart }) => {
  const handleAddToCart = () => {
    onAddToCart({
      id: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
      shop: item.shop
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden">
      {/* Image */}
      <div className="aspect-w-16 aspect-h-9 bg-gray-200">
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
          onClick={handleAddToCart}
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
  );
};

export default FoodCard;
