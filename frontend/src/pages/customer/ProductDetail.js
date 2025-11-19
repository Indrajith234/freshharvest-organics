import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productsAPI } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/common/Loader';
import Message from '../../components/common/Message';
import { PRODUCT_CATEGORIES } from '../../utils/constants';
import { formatPricePerUnit } from '../../utils/format';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);
  
  const { addToCart, isInCart, getCartItem } = useCart();
  const { isAuthenticated } = useAuth();

  const cartItem = getCartItem(parseInt(id));

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await productsAPI.getProduct(id);
      setProduct(response.data.data);
    } catch (error) {
      console.error('Error fetching product:', error);
      setError('Product not found or unable to load product details.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate('/customer-login', { 
        state: { from: `/product/${id}` } 
      });
      return;
    }

    addToCart(product, quantity);
    
    // Show success message
    setError('');
    setTimeout(() => {
      // You could show a toast notification here
    }, 100);
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      navigate('/customer-login', { 
        state: { from: `/product/${id}` } 
      });
      return;
    }

    addToCart(product, quantity);
    navigate('/cart');
  };

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity < 1) return;
    if (newQuantity > product.stock_quantity) {
      setError(`Only ${product.stock_quantity} items available in stock.`);
      return;
    }
    setQuantity(newQuantity);
    setError('');
  };

  const getCategoryIcon = (category) => {
    const found = PRODUCT_CATEGORIES.find(c => c.value === category);
    return found ? found.icon : '📦';
  };

  if (loading) {
    return (
      <div className="container">
        <Loader text="Loading product details..." />
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="container">
        <div className="card p-4 text-center">
          <ErrorMessage message={error} />
          <Link to="/products" className="btn btn-primary mt-2">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container">
        <div className="card p-4 text-center">
          <h2>Product Not Found</h2>
          <p>The product you're looking for doesn't exist.</p>
          <Link to="/products" className="btn btn-primary">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock_quantity === 0;
  const canAddMore = !isOutOfStock && (!cartItem || cartItem.quantity < product.stock_quantity);

  return (
    <div className="container">
      {/* Breadcrumb Navigation */}
      <nav style={{ marginBottom: '2rem' }}>
        <Link to="/" className="text-muted">Home</Link>
        <span className="text-muted" style={{ margin: '0 0.5rem' }}>→</span>
        <Link to="/products" className="text-muted">Products</Link>
        <span className="text-muted" style={{ margin: '0 0.5rem' }}>→</span>
        <span>{product.name}</span>
      </nav>

      {error && (
        <ErrorMessage message={error} dismissible onClose={() => setError('')} />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'start' }}>
        {/* Product Image */}
        <div>
          <div className="card" style={{ padding: '1rem' }}>
            <img 
              src={imageError ? '/images/placeholder-product.jpg' : (product.image_url || '/images/placeholder-product.jpg')} 
              alt={product.name}
              style={{ 
                width: '100%', 
                height: '400px', 
                objectFit: 'contain', 
                borderRadius: 'var(--radius)',
                background: 'var(--background-light)'
              }}
              onError={() => setImageError(true)}
            />
          </div>
        </div>

        {/* Product Info */}
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <span className="product-category" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>
              {getCategoryIcon(product.category)} {product.category}
            </span>
          </div>

          <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{product.name}</h1>
          
          <div className="product-price" style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>
            {formatPricePerUnit(product.price, product.unit)}
          </div>

          {/* Stock Status */}
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ 
              color: isOutOfStock ? 'var(--error-color)' : 'var(--success-color)',
              fontWeight: '600'
            }}>
              {isOutOfStock ? '❌ Out of Stock' : `✅ In Stock (${product.stock_quantity} available)`}
            </p>
          </div>

          {/* Description */}
          {product.description && (
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Description</h3>
              <p style={{ lineHeight: '1.6', color: 'var(--text-light)' }}>
                {product.description}
              </p>
            </div>
          )}

          {/* Add to Cart Section */}
          {!isOutOfStock && (
            <div className="card p-3" style={{ marginBottom: '2rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>Add to Cart</h3>
              
              {/* Quantity Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <label style={{ fontWeight: '600' }}>Quantity:</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button 
                    onClick={() => handleQuantityChange(quantity - 1)}
                    className="btn btn-outline"
                    style={{ width: '40px', height: '40px' }}
                    disabled={quantity <= 1}
                  >
                    -
                  </button>
                  <span style={{ 
                    minWidth: '60px', 
                    textAlign: 'center',
                    fontSize: '1.2rem',
                    fontWeight: '600'
                  }}>
                    {quantity}
                  </span>
                  <button 
                    onClick={() => handleQuantityChange(quantity + 1)}
                    className="btn btn-outline"
                    style={{ width: '40px', height: '40px' }}
                    disabled={quantity >= product.stock_quantity}
                  >
                    +
                  </button>
                </div>
                <span className="text-muted">
                  (Max: {product.stock_quantity})
                </span>
              </div>

              {/* Cart Actions */}
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button 
                  onClick={handleAddToCart}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={!canAddMore}
                  title={!canAddMore ? 'Maximum quantity reached' : 'Add to cart'}
                >
                  {cartItem ? `🛒 Add More (${cartItem.quantity} in cart)` : '🛒 Add to Cart'}
                </button>
                
                <button 
                  onClick={handleBuyNow}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  disabled={!canAddMore}
                >
                  ⚡ Buy Now
                </button>
              </div>

              {cartItem && (
                <div style={{ 
                  marginTop: '1rem', 
                  padding: '0.75rem',
                  background: 'var(--success-light)',
                  borderRadius: 'var(--radius)',
                  textAlign: 'center'
                }}>
                  <span style={{ color: 'var(--success-color)' }}>
                    ✅ {cartItem.quantity} item(s) in your cart
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Product Features */}
          <div className="card p-3">
            <h3 style={{ marginBottom: '1rem' }}>Product Features</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🌱</span>
                <span>100% Organic Certified</span>
              </li>
              <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🚚</span>
                <span>Free Delivery on orders over $50</span>
              </li>
              <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>👍</span>
                <span>Quality Guarantee</span>
              </li>
              <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>💳</span>
                <span>Secure Payment</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Related Products Section - You can implement this later */}
      {/* <RelatedProducts category={product.category} currentProductId={product.id} /> */}
    </div>
  );
};

export default ProductDetail;