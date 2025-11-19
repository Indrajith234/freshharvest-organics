import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import CartItem from '../../components/customer/CartItem';
import OrderSummary from '../../components/customer/OrderSummary';
import { formatCurrency } from '../../utils/format';

const Cart = () => {
  const { cartItems, getCartTotal, getCartItemsCount, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/customer-login', { state: { from: '/cart' } });
      return;
    }

    // For now, just show an alert. You can implement actual checkout later.
    alert('Checkout functionality will be implemented in the next phase!');
  };

  const handleContinueShopping = () => {
    navigate('/products');
  };

  if (cartItems.length === 0) {
    return (
      <div className="container">
        <div className="card p-4 text-center" style={{ maxWidth: '500px', margin: '2rem auto' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛒</div>
          <h2>Your Cart is Empty</h2>
          <p className="text-muted" style={{ marginBottom: '2rem' }}>
            Looks like you haven't added any items to your cart yet.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/products" className="btn btn-primary">
              Continue Shopping
            </Link>
            <Link to="/" className="btn btn-outline">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1>Shopping Cart</h1>
        <p className="text-muted">
          Review your items and proceed to checkout
        </p>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Cart Items */}
        <div className="card p-3">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '1.5rem',
            paddingBottom: '1rem',
            borderBottom: '2px solid var(--border-light)'
          }}>
            <h3 style={{ margin: 0 }}>
              Cart Items ({getCartItemsCount()})
            </h3>
            <button 
              onClick={() => {
                if (window.confirm('Are you sure you want to clear your cart?')) {
                  clearCart();
                }
              }}
              className="btn btn-outline btn-sm"
            >
              🗑️ Clear Cart
            </button>
          </div>

          {/* Cart Items List */}
          <div>
            {cartItems.map(item => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>

          {/* Cart Summary */}
          <div style={{ 
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '2px solid var(--border-light)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>Subtotal:</strong>
                <span className="text-muted" style={{ marginLeft: '0.5rem' }}>
                  ({getCartItemsCount()} items)
                </span>
              </div>
              <strong style={{ fontSize: '1.2rem' }}>
                {formatCurrency(getCartTotal())}
              </strong>
            </div>
          </div>

          {/* Continue Shopping */}
          <div style={{ marginTop: '1.5rem' }}>
            <button 
              onClick={handleContinueShopping}
              className="btn btn-outline w-100"
            >
              ← Continue Shopping
            </button>
          </div>
        </div>

        {/* Order Summary */}
        <OrderSummary 
          onCheckout={handleCheckout}
          showCheckoutButton={true}
        />
      </div>

      {/* Trust Badges */}
      <div style={{ 
        marginTop: '3rem',
        padding: '2rem',
        background: 'var(--background-light)',
        borderRadius: 'var(--radius)',
        textAlign: 'center'
      }}>
        <h3 style={{ marginBottom: '1rem' }}>Shop with Confidence</h3>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '1rem' 
        }}>
          {[
            { icon: '🔒', text: 'Secure Payment' },
            { icon: '🚚', text: 'Fast Delivery' },
            { icon: '👍', text: 'Quality Guarantee' },
            { icon: '💬', text: '24/7 Support' }
          ].map((badge, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
              <span style={{ fontSize: '1.5rem' }}>{badge.icon}</span>
              <span style={{ fontWeight: '500' }}>{badge.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Cart;