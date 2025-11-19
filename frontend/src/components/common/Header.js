import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Header = () => {
  const { user, logout, isAdmin } = useAuth();
  const { getCartItemsCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="header">
      <div className="container">
        <nav className="navbar">
          <Link to="/" className="logo">
            <span>🍎</span>
            FreshHarvest Organics
          </Link>

          <ul className="nav-links">
            <li>
              <Link to="/" className={isActive('/')}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/products" className={isActive('/products')}>
                Products
              </Link>
            </li>

            {user ? (
              <>
                <li>
                  <Link to="/cart" className={isActive('/cart')}>
                    🛒 Cart ({getCartItemsCount()})
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className={isActive('/profile')}>
                    👤 Profile
                  </Link>
                </li>
                
                {isAdmin && (
                  <li className="admin-links">
                    <Link to="/admin/dashboard" className={isActive('/admin/dashboard')}>
                      📊 Dashboard
                    </Link>
                    <Link to="/admin/products" className={isActive('/admin/products')}>
                      🛍️ Products
                    </Link>
                    <Link to="/admin/orders" className={isActive('/admin/orders')}>
                      📦 Orders
                    </Link>
                  </li>
                )}
                
                <li>
                  <button 
                    onClick={handleLogout} 
                    className="btn btn-outline btn-sm"
                    title="Logout"
                  >
                    🚪 Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/customer-login" className={isActive('/customer-login')}>
                    🔐 Customer Login
                  </Link>
                </li>
                <li>
                  <Link to="/admin-login" className={isActive('/admin-login')}>
                    👑 Admin Login
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="btn btn-primary btn-sm">
                    📝 Sign Up
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;