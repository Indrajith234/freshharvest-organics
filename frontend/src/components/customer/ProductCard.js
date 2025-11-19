import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatPricePerUnit } from '../../utils/format';

const ProductCard = ({ product }) => {
  const { addToCart, isInCart, getCartItem } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  const cartItem = getCartItem(product.id);
  const isOutOfStock = product.stock_quantity === 0;

  return (
    <div className="card product-card">
      <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <img 
          src={product.image_url || '/images/placeholder-product.jpg'} 
          alt={product.name}
          className="product-image"
          onError={(e) => {
            e.target.src = '/images/placeholder-product.jpg';
          }}
        />
        <div className="product-info">
          <h3 style={{ 
            fontSize: '1.1rem', 
            marginBottom: '0.5rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {product.name}
          </h3>
          
          <div className="product-price">
            {formatPricePerUnit(product.price, product.unit)}
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className="product-category">
              {product.category}
            </span>
            <span style={{ 
              fontSize: '0.875rem', 
              color: isOutOfStock ? 'var(--error-color)' : 'var(--text-light)'
            }}>
              {isOutOfStock ? 'Out of Stock' : `${product.stock_quantity} left`}
            </span>
          </div>

          {product.description && (
            <p style={{ 
              fontSize: '0.875rem', 
              color: 'var(--text-light)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              marginBottom: '1rem'
            }}>
              {product.description}
            </p>
          )}
        </div>
      </Link>

      <div className="p-2" style={{ borderTop: '1px solid var(--border-light)' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link 
            to={`/product/${product.id}`} 
            className="btn btn-outline"
            style={{ flex: 1 }}
          >
            View Details
          </Link>
          <button 
            onClick={handleAddToCart}
            className="btn btn-primary"
            disabled={isOutOfStock}
            title={isOutOfStock ? 'Out of stock' : 'Add to cart'}
          >
            {cartItem ? `🛒 (${cartItem.quantity})` : '🛒'}
          </button>
        </div>
        
        {isInCart(product.id) && (
          <div style={{ 
            fontSize: '0.75rem', 
            color: 'var(--success-color)', 
            textAlign: 'center',
            marginTop: '0.5rem'
          }}>
            In cart: {cartItem.quantity}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;