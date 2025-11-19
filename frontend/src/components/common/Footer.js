import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer style={{ 
      background: 'linear-gradient(135deg, #1b5e20, #2e7d32)', 
      color: 'white', 
      padding: '3rem 0 2rem',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          {/* Company Info */}
          <div>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🍎 FreshHarvest Organics
            </h3>
            <p style={{ lineHeight: '1.6', opacity: '0.9' }}>
              Fresh, organic products delivered to your doorstep. 
              Quality you can trust, service you'll love.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/" style={{ color: 'white', textDecoration: 'none', opacity: '0.9' }}>
                Home
              </Link>
              <Link to="/products" style={{ color: 'white', textDecoration: 'none', opacity: '0.9' }}>
                Products
              </Link>
              <Link to="/customer-login" style={{ color: 'white', textDecoration: 'none', opacity: '0.9' }}>
                Customer Login
              </Link>
              <Link to="/admin-login" style={{ color: 'white', textDecoration: 'none', opacity: '0.9' }}>
                Admin Login
              </Link>
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Contact Us</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', opacity: '0.9' }}>
              <p>📧 support@freshharvest.com</p>
              <p>📞 1-800-FRESH-NOW</p>
              <p>📍 123 Green Street, Organic City</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.2)',
          paddingTop: '2rem',
          textAlign: 'center',
          opacity: '0.8'
        }}>
          <p>
            &copy; {currentYear} FreshHarvest Organics. All rights reserved. | 
            Made with ❤️ for healthy living
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;