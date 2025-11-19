import React from 'react';

const Loader = ({ size = 'medium', text = 'Loading...' }) => {
  const sizeStyles = {
    small: { width: '20px', height: '20px' },
    medium: { width: '40px', height: '40px' },
    large: { width: '60px', height: '60px' }
  };

  return (
    <div className="text-center p-4">
      <div 
        className="loading-spinner"
        style={sizeStyles[size]}
      ></div>
      {text && (
        <p className="text-muted mt-2" style={{ fontSize: '0.875rem' }}>
          {text}
        </p>
      )}
    </div>
  );
};

export const InlineLoader = () => (
  <div className="loading-spinner" style={{ width: '16px', height: '16px', display: 'inline-block' }}></div>
);

export const PageLoader = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '50vh',
    flexDirection: 'column',
    gap: '1rem'
  }}>
    <div className="loading-spinner" style={{ width: '50px', height: '50px' }}></div>
    <p className="text-muted">Loading FreshHarvest Organics...</p>
  </div>
);

export default Loader;