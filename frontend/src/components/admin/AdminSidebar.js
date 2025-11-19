import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const AdminSidebar = () => {
  const location = useLocation();

  const menuItems = [
    {
      path: '/admin/dashboard',
      label: 'Dashboard',
      icon: '📊',
      description: 'Overview & Analytics'
    },
    {
      path: '/admin/products',
      label: 'Products',
      icon: '🛍️',
      description: 'Manage Products'
    },
    {
      path: '/admin/orders',
      label: 'Orders',
      icon: '📦',
      description: 'View & Manage Orders'
    }
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="admin-sidebar">
      <div style={{ padding: '0 1rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
        <h3 style={{ 
          color: 'white', 
          marginBottom: '0.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          👑 Admin Panel
        </h3>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>
          FreshHarvest Organics
        </p>
      </div>

      <nav>
        {menuItems.map(item => (
          <Link 
            key={item.path}
            to={item.path}
            className={isActive(item.path) ? 'active' : ''}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '1rem 1.5rem'
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
            <div>
              <div style={{ fontWeight: '600' }}>{item.label}</div>
              <div style={{ 
                fontSize: '0.75rem', 
                opacity: '0.8',
                marginTop: '0.125rem'
              }}>
                {item.description}
              </div>
            </div>
          </Link>
        ))}
      </nav>

      <div style={{ 
        marginTop: 'auto', 
        padding: '1rem 1.5rem',
        borderTop: '1px solid rgba(255,255,255,0.2)'
      }}>
        <Link 
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            color: 'white',
            textDecoration: 'none',
            padding: '0.75rem',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: 'var(--radius)',
            transition: 'all 0.3s ease'
          }}
          onMouseOver={(e) => {
            e.target.style.background = 'rgba(255,255,255,0.2)';
          }}
          onMouseOut={(e) => {
            e.target.style.background = 'rgba(255,255,255,0.1)';
          }}
        >
          <span>🏠</span>
          <span>Back to Store</span>
        </Link>
      </div>
    </div>
  );
};

export default AdminSidebar;