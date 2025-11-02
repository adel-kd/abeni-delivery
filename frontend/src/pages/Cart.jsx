import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderAPI } from '../api';
import { Minus, Plus, Trash2, MapPin, CreditCard, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

const Cart = () => {
  const { items, total, itemCount, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [customerLocation, setCustomerLocation] = useState({
    address: '',
    distanceKm: 0
  });

  useEffect(() => {
    // Set default address
    setCustomerLocation({
      address: 'Hawassa University',
      distanceKm: 0
    });
  }, []);

  useEffect(() => {
    if (items.length > 0 && customerLocation.distanceKm > 0) {
      calculateDeliveryFee();
    }
  }, [items, customerLocation.distanceKm]);

  const calculateDeliveryFee = async () => {
    if (items.length === 0 || customerLocation.distanceKm <= 0) {
      setDeliveryFee(0);
      return;
    }

    try {
      setIsCalculating(true);
      
      // Calculate total weight
      const totalWeight = items.reduce((sum, item) => sum + (item.weight || 1) * item.quantity, 0);

      // Determine category (use first item's shop type)
      const category = items[0].shop?.type || 'restaurant';

      const response = await orderAPI.calculateDeliveryFee({
        distanceKm: customerLocation.distanceKm,
        category,
        weight: totalWeight
      });

      setDeliveryFee(response.deliveryFee);
    } catch (error) {
      console.error('Error calculating delivery fee:', error);
      toast.error('Failed to calculate delivery fee');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(itemId);
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    if (!customerLocation.address || !customerLocation.distanceKm || customerLocation.distanceKm <= 0) {
      toast.error('Please enter delivery address and distance');
      return;
    }

    try {
      setIsPlacingOrder(true);

      // Prepare order data
      const orderData = {
        shopId: items[0].shop._id, // Assuming all items are from the same shop
        items: items.map(item => ({
          item: item.id,
          quantity: item.quantity
        })),
        customerLocation: {
          address: customerLocation.address,
          distanceKm: customerLocation.distanceKm
        }
      };

      const response = await orderAPI.createOrder(orderData);
      
      if (response.order) {
        clearCart();
        toast.success('Order placed successfully!');
        navigate('/orders');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      const message = error.response?.data?.message || 'Failed to place order';
      toast.error(message);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Your cart is empty</h2>
            <p className="text-gray-300 mb-6">Add some items to get started</p>
            <button
              onClick={() => navigate('/')}
                      className="bg-primary-500 hover:bg-primary-600 text-black px-6 py-3 rounded-lg font-bold transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/')}
              className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-3xl font-bold text-white">Shopping Cart</h1>
          </div>
          <div className="text-sm text-gray-300">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-secondary-800 rounded-lg shadow-sm border border-secondary-700">
              <div className="p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Items in your cart</h2>
                
                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4 p-4 border border-secondary-700 rounded-lg bg-secondary-900">
                      {/* Item Image */}
                      <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <div className="text-gray-400 text-xs">No Image</div>
                        )}
                      </div>

                      {/* Item Details */}
                      <div className="flex-1">
                        <h3 className="font-medium text-white">{item.name}</h3>
                        <p className="text-sm text-gray-400">{item.shop?.name}</p>
                        <p className="text-lg font-semibold text-primary-500">
                          {item.price.toFixed(2)} ETB
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-secondary-800 rounded-lg shadow-sm border border-secondary-700 sticky top-24">
              <div className="p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Order Summary</h2>
                
                {/* Delivery Location */}
                <div className="mb-4 space-y-3">
                  <div className="p-3 bg-secondary-900 rounded-lg">
                    <label className="block text-sm font-medium text-white mb-2">
                      Delivery Address
                    </label>
                    <input
                      type="text"
                      value={customerLocation.address}
                      onChange={(e) => setCustomerLocation({
                        ...customerLocation,
                        address: e.target.value
                      })}
                      className="w-full px-3 py-2 border border-secondary-700 bg-secondary-900 text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Enter delivery address"
                      required
                    />
                  </div>
                  <div className="p-3 bg-secondary-900 rounded-lg">
                    <label className="block text-sm font-medium text-white mb-2">
                      Distance (km)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={customerLocation.distanceKm}
                      onChange={(e) => {
                        const km = parseFloat(e.target.value) || 0;
                        setCustomerLocation({
                          ...customerLocation,
                          distanceKm: km
                        });
                      }}
                      className="w-full px-3 py-2 border border-secondary-700 bg-secondary-900 text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Enter distance in km"
                      required
                    />
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal ({itemCount} items)</span>
                    <span>{total.toFixed(2)} ETB</span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span>Delivery Fee</span>
                    <span>
                      {isCalculating ? 'Calculating...' : `${deliveryFee.toFixed(2)} ETB`}
                    </span>
                  </div>
                  
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>{(total + deliveryFee).toFixed(2)} ETB</span>
                    </div>
                  </div>
                </div>

                {/* Place Order Button */}
                <button
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder || isCalculating}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                    isPlacingOrder || isCalculating
                      ? 'bg-secondary-700 text-gray-400 cursor-not-allowed'
                      : 'bg-primary-500 hover:bg-primary-600 text-black font-bold'
                  }`}
                >
                  {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                </button>

                {/* Additional Info */}
                <div className="mt-4 text-xs text-gray-500 text-center">
                  <p>You will earn {(Math.floor((total + deliveryFee) / 10))} points with this order</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
