import React, { useState, useEffect } from 'react';
import { driverAPI, orderAPI } from '../../api';
import { Package, MapPin, Clock, CheckCircle, Truck, User, Phone } from 'lucide-react';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

const MyDeliveries = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const response = await driverAPI.getDriverOrders(params);
      setOrders(response.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await orderAPI.updateOrderStatus(orderId, newStatus);
      toast.success('Order status updated successfully!');
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case 'in_transit':
        return <Truck className="w-5 h-5 text-purple-500" />;
      case 'delivered':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      default:
        return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return 'bg-blue-100 text-blue-800';
      case 'in_transit':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
          <h1 className="text-3xl font-bold text-gray-900">My Deliveries</h1>
          <p className="text-gray-600 mt-2">Track and manage your assigned deliveries</p>
        </div>

        {/* Status Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', name: 'All Deliveries' },
              { id: 'accepted', name: 'Accepted' },
              { id: 'in_transit', name: 'In Transit' },
              { id: 'delivered', name: 'Delivered' }
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setStatusFilter(filter.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  statusFilter === filter.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                }`}
              >
                {filter.name}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No deliveries found</h3>
            <p className="text-gray-500">
              {statusFilter === 'all' 
                ? "You haven't been assigned any deliveries yet" 
                : `No ${statusFilter} deliveries found`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Order #{order._id.slice(-8)}
                      </h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        <span className="ml-1 capitalize">{order.status.replace('_', ' ')}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Customer</p>
                        <p className="font-medium">
                          {order.user?.firstname} {order.user?.lastname}
                        </p>
                        <p className="text-sm text-primary-600 font-medium">
                          <Phone className="w-3 h-3 inline mr-1" />
                          {order.user?.phone || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Shop</p>
                        <p className="font-medium">{order.shop?.name}</p>
                        <p className="text-sm text-gray-500 capitalize">{order.shop?.type}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Your Earnings</p>
                        <p className="font-medium text-green-600">
                          {order.driverShare.toFixed(2)} ETB
                        </p>
                        <p className="text-sm text-gray-500">
                          Total: {(order.total + order.deliveryFee).toFixed(2)} ETB
                        </p>
                      </div>
                    </div>

                    {/* Delivery Location */}
                    <div className="flex items-center text-sm text-gray-600 mb-4">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>{order.customerLocation?.address}</span>
                    </div>

                    {/* Items List */}
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">Items ({order.items.length}):</p>
                      <div className="space-y-1">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span>{item.item?.name} x {item.quantity}</span>
                            <span>{(item.price * item.quantity).toFixed(2)} ETB</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="text-sm text-gray-500">
                      <p>Order Date: {formatDate(order.createdAt)}</p>
                      {order.actualDeliveryTime && (
                        <p>Delivered: {formatDate(order.actualDeliveryTime)}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col space-y-2 lg:ml-6 mt-4 lg:mt-0">
                    {order.status === 'accepted' && (
                      <button
                        onClick={() => handleStatusUpdate(order._id, 'in_transit')}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                      >
                        Start Delivery
                      </button>
                    )}

                    {order.status === 'in_transit' && (
                      <button
                        onClick={() => handleStatusUpdate(order._id, 'delivered')}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                      >
                        Mark Delivered
                      </button>
                    )}

                    {order.status === 'delivered' && (
                      <div className="text-center">
                        <p className="text-sm text-green-600 font-medium">Completed</p>
                        <p className="text-xs text-gray-500">
                          Earned {order.driverShare.toFixed(2)} ETB
                        </p>
                      </div>
                    )}

                    <div className="text-sm text-gray-500 text-right">
                      <p>Distance: {order.distance.toFixed(1)} km</p>
                      <p>Weight: {order.weight} kg</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyDeliveries;
