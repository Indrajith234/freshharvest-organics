import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsAPI } from '../../utils/api';
import ProductList from '../../components/customer/ProductList';
import SearchBox from '../../components/common/SearchBox';
import { PRODUCT_CATEGORIES } from '../../utils/constants';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const page = searchParams.get('page') || '1';

  useEffect(() => {
    fetchProducts();
  }, [search, category, page]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {
        page,
        limit: 12
      };
      
      if (search) params.search = search;
      if (category) params.category = category;
      
      const response = await productsAPI.getProducts(params);
      setProducts(response.data.data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (searchTerm) => {
    const newParams = new URLSearchParams();
    if (searchTerm) newParams.set('search', searchTerm);
    if (category) newParams.set('category', category);
    setSearchParams(newParams);
  };

  const handleCategoryFilter = (selectedCategory) => {
    const newParams = new URLSearchParams();
    if (search) newParams.set('search', search);
    if (selectedCategory) newParams.set('category', selectedCategory);
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const hasActiveFilters = search || category;

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1>Our Products</h1>
        <p className="text-muted">
          Discover our wide range of fresh, organic products
          {hasActiveFilters && ' - Filtered results'}
        </p>
      </div>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '250px 1fr', 
        gap: '2rem',
        alignItems: 'start'
      }}>
        {/* Filters Sidebar */}
        <div className="card p-3" style={{ position: 'sticky', top: '100px' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Filters</h3>
            
            <SearchBox 
              onSearch={handleSearch}
              placeholder="Search products..."
              defaultValue={search}
            />
          </div>

          {/* Categories Filter */}
          <div>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Categories</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button 
                onClick={() => handleCategoryFilter('')}
                className={`btn btn-sm ${!category ? 'btn-primary' : 'btn-outline'}`}
                style={{ justifyContent: 'flex-start' }}
              >
                All Categories
              </button>
              {PRODUCT_CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  onClick={() => handleCategoryFilter(cat.value)}
                  className={`btn btn-sm ${category === cat.value ? 'btn-primary' : 'btn-outline'}`}
                  style={{ justifyContent: 'flex-start' }}
                >
                  {cat.icon} {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Active Filters */}
          {hasActiveFilters && (
            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <h4 style={{ fontSize: '1rem', margin: 0 }}>Active Filters</h4>
                <button 
                  onClick={clearFilters}
                  className="btn btn-sm btn-outline"
                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                >
                  Clear All
                </button>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {search && (
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    fontSize: '0.875rem',
                    padding: '0.25rem'
                  }}>
                    <span>Search: "{search}"</span>
                    <button 
                      onClick={() => {
                        const newParams = new URLSearchParams(searchParams);
                        newParams.delete('search');
                        setSearchParams(newParams);
                      }}
                      style={{ 
                        background: 'none', 
                        border: 'none', 
                        cursor: 'pointer',
                        color: 'var(--error-color)'
                      }}
                    >
                      ×
                    </button>
                  </div>
                )}
                {category && (
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    fontSize: '0.875rem',
                    padding: '0.25rem'
                  }}>
                    <span>
                      Category: {PRODUCT_CATEGORIES.find(c => c.value === category)?.label || category}
                    </span>
                    <button 
                      onClick={() => {
                        const newParams = new URLSearchParams(searchParams);
                        newParams.delete('category');
                        setSearchParams(newParams);
                      }}
                      style={{ 
                        background: 'none', 
                        border: 'none', 
                        cursor: 'pointer',
                        color: 'var(--error-color)'
                      }}
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Products Grid */}
        <div>
          <ProductList 
            products={products}
            loading={loading}
            error={error}
            emptyMessage={
              hasActiveFilters 
                ? "No products match your filters. Try adjusting your search criteria."
                : "No products available at the moment. Please check back later."
            }
          />

          {/* Pagination - You can implement this later */}
          {products.length > 0 && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              gap: '1rem',
              marginTop: '2rem',
              padding: '1rem'
            }}>
              <button 
                className="btn btn-outline btn-sm"
                disabled={parseInt(page) <= 1}
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('page', (parseInt(page) - 1).toString());
                  setSearchParams(newParams);
                }}
              >
                ← Previous
              </button>
              
              <span className="text-muted">
                Page {page}
              </span>
              
              <button 
                className="btn btn-outline btn-sm"
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('page', (parseInt(page) + 1).toString());
                  setSearchParams(newParams);
                }}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;