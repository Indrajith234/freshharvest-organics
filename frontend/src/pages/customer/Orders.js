import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ordersAPI } from '../../utils/api';
import Loader from '../../components/common/Loader';
import Message from '../../components/common/Message';
import { ORDER_STATUS } from '../../utils/constants';
import { formatCurrency } from '../../utils/format';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getMyOrders();
      setOrders(response.data.data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to load your orders. Please try again later.');
    } finally {
      setLoading(false);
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

  if (loading) {
    return <Loader text="Loading your orders..." />;
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1>My Orders</h1>
        <p className="text-muted">
          View your order history and track current orders
        </p>
      </div>

      {error && (
        <ErrorMessage message={error} dismissible onClose={() => setError('')} />
      )}

      {orders.length > 0 ? (
        <div className="card">
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>
                      <strong>#{order.id}</strong>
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
                      <button 
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          // For now, just show an alert
                          alert(`Order #${order.id} details will be shown here in the next phase!`);
                        }}
                      >
                        View Details
                      </button>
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
          <h3>No Orders Yet</h3>
          <p className="text-muted" style={{ marginBottom: '2rem' }}>
            You haven't placed any orders yet. Start shopping to see your orders here!
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/products" className="btn btn-primary">
              Start Shopping
            </Link>
            <Link to="/" className="btn btn-outline">
              Back to Home
            </Link>
          </div>
        </div>
      )}

      {/* Order Statistics */}
      {orders.length > 0 && (
        <div style={{ 
          marginTop: '2rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem'
        }}>
          <div className="card text-center p-3">
            <h3>{orders.length}</h3>
            <p>Total Orders</p>
          </div>
          <div className="card text-center p-3">
            <h3>
              {formatCurrency(orders.reduce((total, order) => total + parseFloat(order.total_amount), 0))}
            </h3>
            <p>Total Spent</p>
          </div>
          <div className="card text-center p-3">
            <h3>
              {orders.filter(order => order.status === 'delivered').length}
            </h3>
            <p>Completed Orders</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;