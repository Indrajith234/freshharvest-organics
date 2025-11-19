import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { TotalProductsCard, TotalOrdersCard, TotalCustomersCard, RevenueCard } from '../../components/admin/StatsCard';
import { productsAPI, ordersAPI, usersAPI } from '../../utils/api';
import { formatCurrency, formatPricePerUnit } from '../../utils/format';
import Loader from '../../components/common/Loader';
import Message from '../../components/common/Message';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalRevenue: 0
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch all data in parallel
      const [productsResponse, ordersResponse, usersResponse] = await Promise.all([
        productsAPI.getProducts({ limit: 100 }), // Get all products for count
        ordersAPI.getAllOrders({ limit: 100 }),  // Get all orders for count
        usersAPI.getUsers({ user_type: 'customer', limit: 100 }) // Get customers
      ]);

      const products = productsResponse.data.data || [];
      const orders = ordersResponse.data.data || [];
      const customers = usersResponse.data.data || [];

      // Calculate total revenue
      const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);

      setStats({
        totalProducts: products.length,
        totalOrders: orders.length,
        totalCustomers: customers.length,
        totalRevenue: totalRevenue
      });

      // Get recent products (last 5)
      setRecentProducts(products.slice(0, 5));
      
      // Get recent orders (last 5)
      setRecentOrders(orders.slice(0, 5));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'Pending', color: '#f57c00', bgColor: '#fff3e0' },
      confirmed: { label: 'Confirmed', color: '#1976d2', bgColor: '#e3f2fd' },
      shipped: { label: 'Shipped', color: '#7b1fa2', bgColor: '#f3e5f5' },
      delivered: { label: 'Delivered', color: '#388e3c', bgColor: '#e8f5e8' },
      cancelled: { label: 'Cancelled', color: '#d32f2f', bgColor: '#ffebee' }
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <span 
        className="status-badge"
        style={{ 
          background: config.bgColor,
          color: config.color,
          fontSize: '0.75rem',
          padding: '0.25rem 0.5rem'
        }}
      >
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-content">
          <PageLoader />
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div style={{ marginBottom: '2rem' }}>
          <h1>Admin Dashboard</h1>
          <p className="text-muted">
            Welcome to FreshHarvest Organics Admin Panel
          </p>
        </div>

        {error && (
          <ErrorMessage message={error} dismissible onClose={() => setError('')} />
        )}

        {/* Stats Cards */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
          gap: '1.5rem', 
          marginBottom: '2rem' 
        }}>
          <TotalProductsCard count={stats.totalProducts} />
          <TotalOrdersCard count={stats.totalOrders} />
          <TotalCustomersCard count={stats.totalCustomers} />
          <RevenueCard amount={stats.totalRevenue} />
        </div>

        {/* Quick Actions */}
        <div className="card p-3 mb-3">
          <h3 style={{ marginBottom: '1rem' }}>Quick Actions</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/admin/products/add" className="btn btn-primary">
              ➕ Add New Product
            </Link>
            <Link to="/admin/products" className="btn btn-outline">
              🛍️ Manage Products
            </Link>
            <Link to="/admin/orders" className="btn btn-outline">
              📦 View Orders
            </Link>
            <Link to="/" className="btn btn-outline">
              🏠 Visit Store
            </Link>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Recent Products */}
          <div className="card p-3">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Recent Products</h3>
              <Link to="/admin/products" className="btn btn-outline btn-sm">
                View All
              </Link>
            </div>
            
            {recentProducts.length > 0 ? (
              <div>
                {recentProducts.map(product => (
                  <div 
                    key={product.id}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '1rem',
                      padding: '0.75rem 0',
                      borderBottom: '1px solid var(--border-light)'
                    }}
                  >
                    <img 
                      src={product.image_url || '/images/placeholder-product.jpg'} 
                      alt={product.name}
                      style={{ 
                        width: '40px', 
                        height: '40px', 
                        objectFit: 'cover',
                        borderRadius: '4px'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                        {product.name}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                        {formatPricePerUnit(product.price, product.unit)} • {product.stock_quantity} in stock
                      </div>
                    </div>
                    <span className={`status-badge ${product.is_active ? 'status-active' : 'status-inactive'}`}>
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted text-center">No products found.</p>
            )}
          </div>

          {/* Recent Orders */}
          <div className="card p-3">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Recent Orders</h3>
              <Link to="/admin/orders" className="btn btn-outline btn-sm">
                View All
              </Link>
            </div>
            
            {recentOrders.length > 0 ? (
              <div>
                {recentOrders.map(order => (
                  <div 
                    key={order.id}
                    style={{ 
                      padding: '0.75rem 0',
                      borderBottom: '1px solid var(--border-light)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div style={{ fontWeight: '500' }}>
                        Order #{order.id}
                      </div>
                      {getStatusBadge(order.status)}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                      {formatDate(order.created_at)} • {formatCurrency(order.total_amount)}
                    </div>
                    {order.user_name && (
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                        Customer: {order.user_name}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted text-center">No orders found.</p>
            )}
          </div>
        </div>

        {/* System Info */}
        <div className="card p-3 mt-3">
          <h3 style={{ marginBottom: '1rem' }}>System Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <strong>Environment:</strong> {process.env.NODE_ENV || 'development'}
            </div>
            <div>
              <strong>Last Updated:</strong> {new Date().toLocaleString()}
            </div>
            <div>
              <strong>Total Products:</strong> {stats.totalProducts}
            </div>
            <div>
              <strong>Total Customers:</strong> {stats.totalCustomers}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper component for page loading
const PageLoader = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '50vh',
    flexDirection: 'column',
    gap: '1rem'
  }}>
    <div className="loading-spinner" style={{ width: '50px', height: '50px' }}></div>
    <p className="text-muted">Loading dashboard data...</p>
  </div>
);

const ErrorMessage = ({ message, ...props }) => (
  <Message type="error" message={message} {...props} />
);

export default AdminDashboard;