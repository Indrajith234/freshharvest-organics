import React from 'react';
import ProductCard from './ProductCard';
import Loader from '../common/Loader';
import Message from '../common/Message';

const ProductList = ({ 
  products, 
  loading, 
  error,
  emptyMessage = "No products found.",
  columns = 4 
}) => {
  if (loading) {
    return <Loader text="Loading products..." />;
  }

  if (error) {
    return (
      <ErrorMessage 
        message={error} 
        dismissible 
      />
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="card p-4 text-center">
        <h3>No Products Found</h3>
        <p className="text-muted">{emptyMessage}</p>
      </div>
    );
  }

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fit, minmax(280px, 1fr))`,
    gap: '1.5rem'
  };

  return (
    <div>
      <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>Products ({products.length})</h3>
      </div>
      
      <div style={gridStyle}>
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductList;