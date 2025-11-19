import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { ORDER_STATUS } from '../../utils/constants';
import { ordersAPI } from '../../utils/api';
import Loader from '../../components/common/Loader';
import Message from '../../components/common/Message';
import { formatCurrency, formatPricePerUnit } from '../../utils/format';

const OrderDetails = () => {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await ordersAPI.getOrder(id);
        setOrder(response.data.data);
      } catch (err) {
        console.error('Error loading order details:', err);
        setError('Failed to load order details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrder();
    }
  }, [id]);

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
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-content">
          <Loader text="Loading order details..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-content">
          <Message type="error" message={error} />
          <Link to="/admin/orders" className="btn btn-outline" style={{ marginTop: '1rem' }}>
            ← Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-content">
          <Message type="info" message="Order not found." />
          <Link to="/admin/orders" className="btn btn-outline" style={{ marginTop: '1rem' }}>
            ← Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const items = order.items || [];
  const statusConfig = getStatusConfig(order.status);

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1>Order Details</h1>
              <p className="text-muted">
                Order #{order.id} • Placed on {formatDate(order.created_at)}
              </p>
            </div>
            <Link to="/admin/orders" className="btn btn-outline">
              ← Back to Orders
            </Link>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          {/* Main Content */}
          <div>
            {/* Order Items */}
            <div className="card p-3 mb-3">
              <h3 style={{ marginBottom: '1rem' }}>Order Items</h3>
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price (per unit)</th>
                      <th>Quantity</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(item => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.product_name}</strong>
                        </td>
                        <td>{formatPricePerUnit(item.price, item.unit)}</td>
                        <td>{item.quantity}</td>
                        <td>
                          <strong>{formatCurrency(item.total)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'right', fontWeight: '600' }}>
                        Total:
                      </td>
                      <td style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                        {formatCurrency(order.total_amount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Customer Information */}
            <div className="card p-3">
              <h3 style={{ marginBottom: '1rem' }}>Customer Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <strong>Customer Name:</strong>
                  <p>{order.user_name}</p>
                </div>
                <div>
                  <strong>Email:</strong>
                  <p>{order.user_email}</p>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <strong>Shipping Address:</strong>
                  <p style={{ whiteSpace: 'pre-wrap' }}>{order.shipping_address}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            {/* Order Summary */}
            <div className="card p-3 mb-3">
              <h3 style={{ marginBottom: '1rem' }}>Order Summary</h3>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Order ID:</span>
                  <strong>#{order.id}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Date:</span>
                  <span>{formatDate(order.created_at)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Status:</span>
                  <span 
                    className="status-badge"
                    style={{ 
                      background: statusConfig.bgColor,
                      color: statusConfig.color
                    }}
                  >
                    {statusConfig.label}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Payment Method:</span>
                  <span>{order.payment_method}</span>
                </div>
                <hr />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                  <span>Total:</span>
                  <span>{formatCurrency(order.total_amount)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="card p-3">
              <h3 style={{ marginBottom: '1rem' }}>Order Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <button className="btn btn-primary btn-sm">
                  📧 Send Update
                </button>
                <button className="btn btn-outline btn-sm">
                  🖨️ Print Invoice
                </button>
                <button className="btn btn-outline btn-sm">
                  🔄 Update Status
                </button>
                <button className="btn btn-outline btn-sm">
                  📦 Track Shipment
                </button>
              </div>
            </div>

            {/* Notes */}
            <div className="card p-3 mt-3">
              <h3 style={{ marginBottom: '1rem' }}>Order Notes</h3>
              <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                Add internal notes about this order for your team.
              </p>
              <textarea 
                className="form-control"
                placeholder="Add notes here..."
                rows="4"
                style={{ fontSize: '0.875rem' }}
              />
              <button className="btn btn-outline btn-sm mt-2">
                Save Notes
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrderDetails;