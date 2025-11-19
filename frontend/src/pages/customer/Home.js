import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI } from '../../utils/api';
import ProductCard from '../../components/customer/ProductCard';
import Loader from '../../components/common/Loader';
import { PRODUCT_CATEGORIES } from '../../utils/constants';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      const [productsResponse] = await Promise.all([
        productsAPI.getProducts({ limit: 8 })
      ]);

      setFeaturedProducts(productsResponse.data.data || []);
      setCategories(PRODUCT_CATEGORIES);
    } catch (error) {
      console.error('Error fetching home data:', error);
      setError('Failed to load featured products');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader text="Loading FreshHarvest Organics..." />;
  }

  return (
    <div className="container">
      {/* Hero Section */}
      <section style={{ 
        background: 'linear-gradient(135deg, var(--primary-dark), var(--primary-color))',
        color: 'white',
        padding: '4rem 2rem',
        borderRadius: 'var(--radius)',
        textAlign: 'center',
        marginBottom: '3rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <h1 style={{ 
            fontSize: '3rem', 
            marginBottom: '1rem',
            fontWeight: 'bold'
          }}>
            🍎 FreshHarvest Organics
          </h1>
          <p style={{ 
            fontSize: '1.3rem', 
            marginBottom: '2rem',
            opacity: 0.9,
            maxWidth: '600px',
            margin: '0 auto 2rem'
          }}>
            Fresh, Organic Products Delivered to Your Doorstep
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/products" className="btn btn-secondary btn-lg">
              🛍️ Shop Now
            </Link>
            <Link to="/customer-login" className="btn btn-outline btn-lg" style={{ color: 'white', borderColor: 'white' }}>
              🔐 My Account
            </Link>
          </div>
        </div>
        
        {/* Background pattern */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%23ffffff' fill-opacity='0.1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          opacity: 0.3
        }}></div>
      </section>

      {/* Featured Products */}
      <section style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>Featured Products</h2>
          <Link to="/products" className="btn btn-outline">
            View All Products →
          </Link>
        </div>
        
        {error ? (
          <div className="alert alert-error">
            {error}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="products-grid">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="card p-4 text-center">
            <h3>No Featured Products</h3>
            <p className="text-muted">Check back later for new organic products!</p>
          </div>
        )}
      </section>

      {/* Categories Section */}
      <section style={{ marginBottom: '4rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Shop by Category</h2>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '1.5rem' 
        }}>
          {categories.map(category => (
            <Link 
              key={category.value}
              to={`/products?category=${category.value}`}
              className="card"
              style={{ 
                textDecoration: 'none', 
                color: 'inherit',
                textAlign: 'center',
                padding: '2rem 1rem',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                {category.icon}
              </div>
              <h3 style={{ marginBottom: '0.5rem' }}>{category.label}</h3>
              <p style={{ color: 'var(--text-light)', margin: 0 }}>
                Fresh organic {category.label.toLowerCase()}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section style={{ 
        background: 'var(--background-light)',
        padding: '3rem 2rem',
        borderRadius: 'var(--radius)',
        textAlign: 'center'
      }}>
        <h2 style={{ marginBottom: '2rem' }}>Why Choose FreshHarvest?</h2>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '2rem' 
        }}>
          {[
            { icon: '🌱', title: '100% Organic', desc: 'Certified organic products from trusted farms' },
            { icon: '🚚', title: 'Fast Delivery', desc: 'Fresh delivery to your doorstep within 24 hours' },
            { icon: '💰', title: 'Best Prices', desc: 'Competitive prices with regular discounts' },
            { icon: '👍', title: 'Quality Guarantee', desc: 'Satisfaction guaranteed or your money back' }
          ].map((feature, index) => (
            <div key={index} className="text-center">
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
                {feature.icon}
              </div>
              <h4 style={{ marginBottom: '0.5rem' }}>{feature.title}</h4>
              <p style={{ color: 'var(--text-light)', margin: 0 }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;