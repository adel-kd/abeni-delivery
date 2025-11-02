import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import Favorites from './pages/Favorites';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageShops from './pages/admin/ManageShops';
import ManageItems from './pages/admin/ManageItems';
import ManageDrivers from './pages/admin/ManageDrivers';
import ManageOrders from './pages/admin/ManageOrders';

// Driver Pages
import DriverDashboard from './pages/driver/DriverDashboard';
import MyDeliveries from './pages/driver/MyDeliveries';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Customer Routes - accessible by customer, driver, and admin */}
              <Route 
                path="/cart" 
                element={
                  <ProtectedRoute allowedRoles={['customer', 'driver', 'admin']}>
                    <Cart />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/orders" 
                element={
                  <ProtectedRoute allowedRoles={['customer', 'driver', 'admin']}>
                    <Orders />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/favorites" 
                element={
                  <ProtectedRoute allowedRoles={['customer', 'driver', 'admin']}>
                    <Favorites />
                  </ProtectedRoute>
                } 
              />

              {/* Driver Routes - accessible by driver and admin */}
              <Route 
                path="/driver/dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['driver', 'admin']}>
                    <DriverDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/driver/deliveries" 
                element={
                  <ProtectedRoute allowedRoles={['driver', 'admin']}>
                    <MyDeliveries />
                  </ProtectedRoute>
                } 
              />

              {/* Admin Routes - accessible only by admin */}
              <Route 
                path="/admin/dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/shops" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageShops />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/items" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageItems />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/drivers" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageDrivers />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/orders" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageOrders />
                  </ProtectedRoute>
                } 
              />
            </Routes>
            
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#4ade80',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 4000,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
