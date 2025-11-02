import React, { useState, useEffect } from 'react';
import { orderAPI, driverAPI } from '../../api';
import { Package, User, MapPin, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchData();
  }, [statusFilter, page]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersResponse, driversResponse] = await Promise.all([
        orderAPI.getAllOrders({ 
          status: statusFilter !== 'all' ? statusFilter : undefined,
          page,
          limit: 10
        }),
        driverAPI.getAllDrivers({ active: true })
      ]);
      
      setOrders(ordersResponse.orders);
      setTotalPages(ordersResponse.totalPages);
      setDrivers(driversResponse.drivers);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await orderAPI.updateOrderStatus(orderId, newStatus);
      toast.success('Order status updated successfully!');
      fetchData();
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'accepted':
        return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case 'in_transit':
        return <Truck className="w-5 h-5 text-purple-500" />;
      case 'delivered':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
        return 'bg-blue-100 text-blue-800';
      case 'in_transit':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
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
          <h1 className="text-3xl font-bold text-gray-900">Manage Orders</h1>
          <p className="text-gray-600 mt-2">View and manage all delivery orders</p>
        </div>

        {/* Status Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', name: 'All Orders' },
              { id: 'pending', name: 'Pending' },
              { id: 'accepted', name: 'Accepted' },
              { id: 'in_transit', name: 'In Transit' },
              { id: 'delivered', name: 'Delivered' },
              { id: 'cancelled', name: 'Cancelled' }
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => {
                  setStatusFilter(filter.id);
                  setPage(1);
                }}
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
            <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
            <p className="text-gray-500">
              {statusFilter === 'all' 
                ? "No orders have been placed yet" 
                : `No ${statusFilter} orders found`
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
                        {order.user?.phone && (
                          <p className="text-sm text-gray-500">{order.user.phone}</p>
                        )}
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Shop</p>
                        <p className="font-medium">{order.shop?.name}</p>
                        <p className="text-sm text-gray-500 capitalize">{order.shop?.type}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Amount</p>
                        <p className="font-medium text-primary-600">
                          {(order.total + order.deliveryFee).toFixed(2)} ETB
                        </p>
                        <p className="text-sm text-gray-500">
                          Delivery: {order.deliveryFee.toFixed(2)} ETB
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

                    {/* Driver Info */}
                    {order.driver && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800 font-medium">Assigned Driver</p>
                        <p className="text-blue-700">
                          {order.driver.firstname} {order.driver.lastname}
                        </p>
                        {order.driver.phone && (
                          <p className="text-sm text-blue-600">{order.driver.phone}</p>
                        )}
                      </div>
                    )}

                    <div className="text-sm text-gray-500">
                      <p>Order Date: {formatDate(order.createdAt)}</p>
                      {order.actualDeliveryTime && (
                        <p>Delivered: {formatDate(order.actualDeliveryTime)}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col space-y-2 lg:ml-6 mt-4 lg:mt-0">
                    {order.status === 'pending' && (
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleStatusUpdate(order._id, e.target.value);
                          }
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        defaultValue=""
                      >
                        <option value="">Assign Driver</option>
                        {drivers.map(driver => (
                          <option key={driver._id} value={driver._id}>
                            {driver.firstname} {driver.lastname}
                          </option>
                        ))}
                      </select>
                    )}

                    {order.status === 'accepted' && (
                      <button
                        onClick={() => handleStatusUpdate(order._id, 'in_transit')}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                      >
                        Mark In Transit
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

                    {(order.status === 'pending' || order.status === 'accepted') && (
                      <button
                        onClick={() => handleStatusUpdate(order._id, 'cancelled')}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <div className="flex space-x-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`px-3 py-2 border rounded-lg ${
                    page === pageNum
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
                className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageOrders;
