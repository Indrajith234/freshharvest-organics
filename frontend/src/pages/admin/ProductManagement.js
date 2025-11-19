import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { productsAPI } from '../../utils/api';
import Loader from '../../components/common/Loader';
import Message from '../../components/common/Message';
import SearchBox from '../../components/common/SearchBox';
import { PRODUCT_CATEGORIES } from '../../utils/constants';
import { formatCurrency, formatPricePerUnit } from '../../utils/format';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, categoryFilter]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getProducts({ limit: 1000 }); // Get all products
      setProducts(response.data.data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (categoryFilter) {
      filtered = filtered.filter(product => product.category === categoryFilter);
    }

    setFilteredProducts(filtered);
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleCategoryFilter = (category) => {
    setCategoryFilter(category);
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (!window.confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await productsAPI.deleteProduct(productId);
      setMessage(`Product "${productName}" deleted successfully`);
      fetchProducts(); // Refresh the list
    } catch (error) {
      console.error('Error deleting product:', error);
      setError('Failed to delete product. Please try again.');
    }
  };

  const toggleProductStatus = async (product) => {
    try {
      await productsAPI.updateProduct(product.id, {
        ...product,
        is_active: !product.is_active
      });
      setMessage(`Product ${!product.is_active ? 'activated' : 'deactivated'} successfully`);
      fetchProducts(); // Refresh the list
    } catch (error) {
      console.error('Error updating product:', error);
      setError('Failed to update product status. Please try again.');
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('');
  };

  const hasActiveFilters = searchTerm || categoryFilter;
  const defaultCategoryValues = PRODUCT_CATEGORIES.map(c => c.value);
  const customCategories = Array.from(
    new Set(
      products
        .map(product => product.category)
        .filter(category => !defaultCategoryValues.includes(category))
    )
  );

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-content">
          <PageLoader />
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1>Product Management</h1>
            <p className="text-muted">
              Manage your product catalog and inventory
              {hasActiveFilters && ` - Showing ${filteredProducts.length} of ${products.length} products`}
            </p>
          </div>
          <Link to="/admin/products/add" className="btn btn-primary">
            ➕ Add New Product
          </Link>
        </div>

        {message && (
          <SuccessMessage message={message} dismissible onClose={() => setMessage('')} />
        )}
        {error && (
          <ErrorMessage message={error} dismissible onClose={() => setError('')} />
        )}

        {/* Filters */}
        <div className="card p-3 mb-3">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'end' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Search Products
              </label>
              <SearchBox 
                onSearch={handleSearch}
                placeholder="Search by name or description..."
                defaultValue={searchTerm}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Filter by Category
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => handleCategoryFilter(e.target.value)}
                className="form-control"
              >
                <option value="">All Categories</option>
                {PRODUCT_CATEGORIES.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.icon} {category.label}
                  </option>
                ))}
                {customCategories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-muted">
                  {filteredProducts.length} products found
                </span>
                <button 
                  onClick={clearFilters}
                  className="btn btn-outline btn-sm"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Products Table */}
        {filteredProducts.length > 0 ? (
          <div className="card">
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price (per unit)</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(product => (
                    <tr key={product.id}>
                      <td>
                        <strong>#{product.id}</strong>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img 
                            src={product.image_url || '/images/placeholder-product.jpg'} 
                            alt={product.name}
                            style={{ 
                              width: '50px', 
                              height: '50px', 
                              objectFit: 'cover',
                              borderRadius: '4px'
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                              {product.name}
                            </div>
                            {product.description && (
                              <div style={{ 
                                fontSize: '0.875rem', 
                                color: 'var(--text-light)',
                                maxWidth: '200px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}>
                                {product.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="product-category">
                          {PRODUCT_CATEGORIES.find(c => c.value === product.category)?.icon ?? '🆕'}{' '}
                          {PRODUCT_CATEGORIES.find(c => c.value === product.category)?.label || product.category}
                        </span>
                      </td>
                      <td>
                        <strong>{formatPricePerUnit(product.price, product.unit)}</strong>
                      </td>
                      <td>
                        <span style={{ 
                          color: product.stock_quantity === 0 ? 'var(--error-color)' : 
                                 product.stock_quantity < 10 ? 'var(--warning-color)' : 'var(--success-color)',
                          fontWeight: '500'
                        }}>
                          {product.stock_quantity}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${product.is_active ? 'status-active' : 'status-inactive'}`}>
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <Link 
                            to={`/admin/products/edit/${product.id}`}
                            className="btn btn-outline btn-sm"
                            title="Edit product"
                          >
                            ✏️ Edit
                          </Link>
                          <button
                            onClick={() => toggleProductStatus(product)}
                            className={`btn btn-sm ${product.is_active ? 'btn-warning' : 'btn-success'}`}
                            title={product.is_active ? 'Deactivate product' : 'Activate product'}
                          >
                            {product.is_active ? '⏸️ Deactivate' : '▶️ Activate'}
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id, product.name)}
                            className="btn btn-danger btn-sm"
                            title="Delete product"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="card p-4 text-center">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📦</div>
            <h3>No Products Found</h3>
            <p className="text-muted" style={{ marginBottom: '2rem' }}>
              {hasActiveFilters 
                ? "No products match your filters. Try adjusting your search criteria."
                : "You haven't added any products yet."
              }
            </p>
            <Link to="/admin/products/add" className="btn btn-primary">
              ➕ Add Your First Product
            </Link>
          </div>
        )}

        {/* Summary Stats */}
        {products.length > 0 && (
          <div style={{ 
            marginTop: '2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '1rem'
          }}>
            <div className="card text-center p-2">
              <h4>{products.length}</h4>
              <p>Total Products</p>
            </div>
            <div className="card text-center p-2">
              <h4>{products.filter(p => p.is_active).length}</h4>
              <p>Active Products</p>
            </div>
            <div className="card text-center p-2">
              <h4>{products.filter(p => p.stock_quantity === 0).length}</h4>
              <p>Out of Stock</p>
            </div>
            <div className="card text-center p-2">
              <h4>
                {formatCurrency(products.reduce((sum, product) => sum + (product.price * product.stock_quantity), 0))}
              </h4>
              <p>Inventory Value</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper components
const PageLoader = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '50vh',
    flexDirection: 'column',
    gap: '1rem'
  }}>
    <div className="loading-spinner" style={{ width: '50px', height: '50px' }}></div>
    <p className="text-muted">Loading products...</p>
  </div>
);

const SuccessMessage = ({ message, ...props }) => (
  <Message type="success" message={message} {...props} />
);

const ErrorMessage = ({ message, ...props }) => (
  <Message type="error" message={message} {...props} />
);

export default ProductManagement;