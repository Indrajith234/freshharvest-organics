import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatCurrency, formatPricePerUnit } from '../../utils/format';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity === 0) {
      removeFromCart(item.id);
    } else {
      updateQuantity(item.id, newQuantity);
    }
  };

  const handleRemove = () => {
    if (window.confirm(`Remove ${item.name} from cart?`)) {
      removeFromCart(item.id);
    }
  };

  const totalPrice = item.price * item.quantity;

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      padding: '1rem 0',
      borderBottom: '1px solid var(--border-light)',
      gap: '1rem'
    }}>
      {/* Product Image */}
      <Link to={`/product/${item.id}`}>
        <img 
          src={item.image_url || '/images/placeholder-product.jpg'} 
          alt={item.name}
          style={{ 
            width: '80px', 
            height: '80px', 
            objectFit: 'cover', 
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border-light)'
          }}
        />
      </Link>
      
      {/* Product Info */}
      <div style={{ flex: 1 }}>
        <Link 
          to={`/product/${item.id}`}
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <h4 style={{ marginBottom: '0.25rem' }}>{item.name}</h4>
        </Link>
        <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
          {item.category}
        </p>
        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
          {formatPricePerUnit(item.price, item.unit)}
        </div>
      </div>

      {/* Quantity Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button 
            onClick={() => handleQuantityChange(item.quantity - 1)}
            className="btn btn-outline btn-sm"
            style={{ width: '32px', height: '32px', padding: 0 }}
            disabled={item.quantity <= 1}
          >
            -
          </button>
          <span style={{ 
            minWidth: '40px', 
            textAlign: 'center',
            fontWeight: '600'
          }}>
            {item.quantity}
          </span>
          <button 
            onClick={() => handleQuantityChange(item.quantity + 1)}
            className="btn btn-outline btn-sm"
            style={{ width: '32px', height: '32px', padding: 0 }}
            disabled={item.quantity >= item.stock_quantity}
            title={item.quantity >= item.stock_quantity ? 'Maximum stock reached' : ''}
          >
            +
          </button>
        </div>

        {/* Total Price */}
        <div style={{ minWidth: '80px', textAlign: 'right', fontWeight: '600' }}>
          {formatCurrency(totalPrice)}
        </div>

        {/* Remove Button */}
        <button 
          onClick={handleRemove}
          className="btn btn-danger btn-sm"
          style={{ padding: '0.5rem' }}
          title="Remove from cart"
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

export default CartItem;