import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { ordersAPI } from '../../utils/api';
import Loader from '../../components/common/Loader';
import Message from '../../components/common/Message';
import { ORDER_STATUS } from '../../utils/constants';
import { formatCurrency } from '../../utils/format';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getAllOrders({ limit: 1000 });
      setOrders(response.data.data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = orders;

    if (statusFilter) {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await ordersAPI.updateOrderStatus(orderId, { status: newStatus });
      setMessage(`Order #${orderId} status updated to ${newStatus}`);
      fetchOrders(); // Refresh orders
    } catch (error) {
      console.error('Error updating order status:', error);
      setError('Failed to update order status. Please try again.');
    }
  };

  const getStatusConfig = (status) => {
    return ORDER_STATUS[status] || { 
      label: status, 
      color: '#666', 
      bgColor: '#f5f5f5' 
    };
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

  const clearFilters = () => {
    setStatusFilter('');
  };

  const hasActiveFilters = statusFilter;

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
          <h1>Order Management</h1>
          <p className="text-muted">
            View and manage customer orders
            {hasActiveFilters && ` - Showing ${filteredOrders.length} of ${orders.length} orders`}
          </p>
        </div>

        {message && (
          <SuccessMessage message={message} dismissible onClose={() => setMessage('')} />
        )}
        {error && (
          <ErrorMessage message={error} dismissible onClose={() => setError('')} />
        )}

        {/* Filters */}
        <div className="card p-3 mb-3">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'end' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-control"
              >
                <option value="">All Statuses</option>
                {Object.entries(ORDER_STATUS).map(([value, config]) => (
                  <option key={value} value={value}>
                    {config.label}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Quick Actions
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  onClick={clearFilters}
                  className="btn btn-outline btn-sm"
                  disabled={!hasActiveFilters}
                >
                  Clear Filters
                </button>
                <button 
                  onClick={fetchOrders}
                  className="btn btn-outline btn-sm"
                >
                  🔄 Refresh
                </button>
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-muted">
                  {filteredOrders.length} orders found
                </span>
                <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <span>Active filter: </span>
                  <span 
                    className="status-badge"
                    style={{ 
                      background: getStatusConfig(statusFilter).bgColor,
                      color: getStatusConfig(statusFilter).color
                    }}
                  >
                    {getStatusConfig(statusFilter).label}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Orders Table */}
        {filteredOrders.length > 0 ? (
          <div className="card">
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(order => (
                    <tr key={order.id}>
                      <td>
                        <strong>#{order.id}</strong>
                      </td>
                      <td>
                        <div>
                          <div style={{ fontWeight: '500' }}>
                            {order.user_name || 'N/A'}
                          </div>
                          {order.user_email && (
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                              {order.user_email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        {formatDate(order.created_at)}
                      </td>
                      <td>
                        {order.items?.length || 0} item(s)
                      </td>
                      <td>
                        <strong>{formatCurrency(order.total_amount)}</strong>
                      </td>
                      <td>
                        <span 
                          className="status-badge"
                          style={{ 
                            background: getStatusConfig(order.status).bgColor,
                            color: getStatusConfig(order.status).color
                          }}
                        >
                          {getStatusConfig(order.status).label}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button 
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              // Show order details - implement modal or detail page
                              alert(`Order #${order.id} details:\n\nCustomer: ${order.user_name}\nTotal: ${formatCurrency(order.total_amount)}\nStatus: ${order.status}\n\nFull details will be implemented in the next phase.`);
                            }}
                          >
                            👁️ View
                          </button>
                          
                          {/* Status Update Dropdown */}
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                            className="form-control"
                            style={{ 
                              fontSize: '0.875rem',
                              padding: '0.25rem 0.5rem',
                              minWidth: '120px'
                            }}
                          >
                            {Object.entries(ORDER_STATUS).map(([value, config]) => (
                              <option key={value} value={value}>
                                {config.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="card p-4 text-center">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📦</div>
            <h3>No Orders Found</h3>
            <p className="text-muted" style={{ marginBottom: '2rem' }}>
              {hasActiveFilters 
                ? "No orders match your filters. Try adjusting your criteria."
                : "No orders have been placed yet."
              }
            </p>
            {!hasActiveFilters && (
              <button 
                onClick={fetchOrders}
                className="btn btn-primary"
              >
                🔄 Refresh Orders
              </button>
            )}
          </div>
        )}

        {/* Order Statistics */}
        {orders.length > 0 && (
          <div style={{ 
            marginTop: '2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '1rem'
          }}>
            <div className="card text-center p-2">
              <h4>{orders.length}</h4>
              <p>Total Orders</p>
            </div>
            <div className="card text-center p-2">
              <h4>
                {formatCurrency(orders.reduce((total, order) => total + parseFloat(order.total_amount), 0))}
              </h4>
              <p>Total Revenue</p>
            </div>
            <div className="card text-center p-2">
              <h4>
                {orders.filter(order => order.status === 'pending').length}
              </h4>
              <p>Pending</p>
            </div>
            <div className="card text-center p-2">
              <h4>
                {orders.filter(order => order.status === 'delivered').length}
              </h4>
              <p>Delivered</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper components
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
    <p className="text-muted">Loading orders...</p>
  </div>
);

const SuccessMessage = ({ message, ...props }) => (
  <Message type="success" message={message} {...props} />
);

const ErrorMessage = ({ message, ...props }) => (
  <Message type="error" message={message} {...props} />
);

export default OrderManagement;