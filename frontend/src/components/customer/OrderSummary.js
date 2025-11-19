import React from 'react';
import { useCart } from '../../context/CartContext';
import { formatCurrency, formatPricePerUnit } from '../../utils/format';

const OrderSummary = ({ 
  showCheckoutButton = true, 
  onCheckout,
  shippingCost = 5.00,
  taxRate = 0.1 
}) => {
  const { cartItems, getCartTotal, getCartItemsCount, clearCart } = useCart();

  const subtotal = getCartTotal();
  const tax = subtotal * taxRate;
  const total = subtotal + shippingCost + tax;

  if (cartItems.length === 0) {
    return null;
  }

  return (
    <div className="card p-3" style={{ position: 'sticky', top: '100px' }}>
      <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
        Order Summary
      </h3>
      
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span>Items ({getCartItemsCount()}):</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span>Shipping:</span>
          <span>{formatCurrency(shippingCost)}</span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span>Tax ({taxRate * 100}%):</span>
          <span>{formatCurrency(tax)}</span>
        </div>
        
        <hr style={{ margin: '1rem 0', border: 'none', borderTop: '1px solid var(--border-light)' }} />
        
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem' }}>
          <span>Total:</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </div>

      {showCheckoutButton && (
        <button 
          onClick={onCheckout}
          className="btn btn-primary"
          style={{ width: '100%', marginBottom: '0.5rem' }}
        >
          🛒 Proceed to Checkout
        </button>
      )}
      
      <button 
        onClick={clearCart}
        className="btn btn-outline"
        style={{ width: '100%' }}
      >
        🗑️ Clear Cart
      </button>

      {/* Cart Items Preview */}
      <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
        <h4 style={{ fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-light)' }}>
          Items in Cart:
        </h4>
        {cartItems.slice(0, 3).map(item => (
          <div key={item.id} style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            fontSize: '0.75rem',
            marginBottom: '0.25rem'
          }}>
            <span style={{ 
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '120px'
            }}>
              {item.name}
            </span>
            <span>
              {item.quantity} × {formatPricePerUnit(item.price, item.unit)}
            </span>
          </div>
        ))}
        {cartItems.length > 3 && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', textAlign: 'center' }}>
            +{cartItems.length - 3} more items
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderSummary;