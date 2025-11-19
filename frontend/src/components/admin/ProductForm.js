import React from 'react';
import { PRODUCT_CATEGORIES, CUSTOM_CATEGORY_VALUE, PRODUCT_UNITS } from '../../utils/constants';

const ProductForm = ({ 
  formData, 
  onChange, 
  onSubmit, 
  loading = false,
  isEdit = false 
}) => {
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const updatedValue = type === 'checkbox' ? checked : value;
    const updatedForm = {
      ...formData,
      [name]: updatedValue
    };

    if (name === 'category' && value !== CUSTOM_CATEGORY_VALUE) {
      updatedForm.custom_category = '';
    }

    onChange(updatedForm);
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    onChange({
      ...formData,
      [name]: value === '' ? '' : parseFloat(value)
    });
  };

  const isCustomCategory = formData.category === CUSTOM_CATEGORY_VALUE;

  const categoryValue = isCustomCategory ? CUSTOM_CATEGORY_VALUE : (formData.category || '');

  return (
    <form onSubmit={onSubmit}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Product Name */}
        <div className="form-group">
          <label htmlFor="name">Product Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name || ''}
            onChange={handleInputChange}
            className="form-control"
            placeholder="Enter product name"
            required
            disabled={loading}
          />
        </div>

        {/* Category */}
        <div className="form-group">
          <label htmlFor="category">Category *</label>
          <select
            id="category"
            name="category"
            value={categoryValue}
            onChange={handleInputChange}
            className="form-control"
            required
            disabled={loading}
          >
            <option value="">Select a category</option>
            {PRODUCT_CATEGORIES.map(category => (
              <option key={category.value} value={category.value}>
                {category.icon} {category.label}
              </option>
            ))}
            <option value={CUSTOM_CATEGORY_VALUE}>➕ Custom category...</option>
          </select>
        </div>

        {/* Unit */}
        <div className="form-group">
          <label htmlFor="unit">Unit *</label>
          <select
            id="unit"
            name="unit"
            value={formData.unit || 'kg'}
            onChange={handleInputChange}
            className="form-control"
            required
            disabled={loading}
          >
            <option value="">Select a unit</option>
            {PRODUCT_UNITS.map(unit => (
              <option key={unit.value} value={unit.value}>
                {unit.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Custom Category */}
      {isCustomCategory && (
        <div className="form-group">
          <label htmlFor="custom_category">Custom Category *</label>
          <input
            type="text"
            id="custom_category"
            name="custom_category"
            value={formData.custom_category || ''}
            onChange={handleInputChange}
            className="form-control"
            placeholder="Enter custom category name"
            required
            disabled={loading}
          />
        </div>
      )}

      {/* Description */}
      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          value={formData.description || ''}
          onChange={handleInputChange}
          className="form-control"
          placeholder="Enter product description"
          rows="4"
          disabled={loading}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Price */}
        <div className="form-group">
          <label htmlFor="price">Price (per unit) *</label>
          <input
            type="number"
            id="price"
            name="price"
            value={formData.price || ''}
            onChange={handleNumberChange}
            className="form-control"
            placeholder="0.00"
            step="0.01"
            min="0"
            required
            disabled={loading}
          />
          <small className="text-muted">
            This value will be displayed as {`₹X / unit`} across the app.
          </small>
        </div>

        {/* Stock Quantity */}
        <div className="form-group">
          <label htmlFor="stock_quantity">Stock Quantity *</label>
          <input
            type="number"
            id="stock_quantity"
            name="stock_quantity"
            value={formData.stock_quantity || ''}
            onChange={handleNumberChange}
            className="form-control"
            placeholder="0"
            min="0"
            required
            disabled={loading}
          />
        </div>
      </div>

      {/* Image URL */}
      <div className="form-group">
        <label htmlFor="image_url">Image URL (optional)</label>
        <input
          type="text"
          id="image_url"
          name="image_url"
          value={formData.image_url || ''}
          onChange={handleInputChange}
          className="form-control"
          placeholder="https://example.com/image.jpg or /images/product.jpg"
          disabled={loading}
        />
        <small className="text-muted">
          You can leave this blank or use a relative path such as /images/product.jpg.
        </small>
        {formData.image_url && (
          <div style={{ marginTop: '0.5rem' }}>
            <img 
              src={formData.image_url} 
              alt="Preview" 
              style={{ 
                maxWidth: '200px', 
                maxHeight: '200px', 
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border-light)'
              }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
      </div>

      {/* Active Status */}
      <div className="form-group">
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            name="is_active"
            checked={formData.is_active !== false}
            onChange={handleInputChange}
            disabled={loading}
          />
          <span>Active Product</span>
        </label>
        <small className="text-muted">
          Inactive products won't be visible to customers
        </small>
      </div>

      {/* Submit Button */}
      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="loading-spinner" style={{ width: '16px', height: '16px' }}></div>
              {isEdit ? 'Updating...' : 'Creating...'}
            </>
          ) : (
            isEdit ? 'Update Product' : 'Create Product'
          )}
        </button>
        
        <button 
          type="button" 
          className="btn btn-outline"
          onClick={() => window.history.back()}
          disabled={loading}
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default ProductForm;