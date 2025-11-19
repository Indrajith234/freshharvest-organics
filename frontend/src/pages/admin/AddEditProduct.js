import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import ProductForm from '../../components/admin/ProductForm';
import { productsAPI } from '../../utils/api';
import { PRODUCT_CATEGORIES, CUSTOM_CATEGORY_VALUE } from '../../utils/constants';
import Loader from '../../components/common/Loader';
import Message from '../../components/common/Message';

const AddEditProduct = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image_url: '',
    category: 'fruits',
    unit: 'kg',
    custom_category: '',
    stock_quantity: '',
    is_active: true
  });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEdit);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      fetchProduct();
    }
  }, [id, isEdit]);

  const fetchProduct = async () => {
    try {
      setPageLoading(true);
      const response = await productsAPI.getProduct(id);
      const product = response.data.data;
      const isStandardCategory = PRODUCT_CATEGORIES.some(cat => cat.value === product.category);

      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price.toString(),
        image_url: product.image_url || '',
        category: isStandardCategory ? product.category : CUSTOM_CATEGORY_VALUE,
        unit: product.unit || 'kg',
        custom_category: isStandardCategory ? '' : product.category,
        stock_quantity: product.stock_quantity.toString(),
        is_active: product.is_active !== false
      });
    } catch (error) {
      console.error('Error fetching product:', error);
      setError('Error loading product. Please try again.');
    } finally {
      setPageLoading(false);
    }
  };

  const handleFormChange = (newFormData) => {
    setFormData(newFormData);
    // Clear messages when user starts typing
    if (message) setMessage('');
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      // Validate required fields
      if (!formData.name.trim()) {
        throw new Error('Product name is required');
      }
      if (!formData.price || parseFloat(formData.price) <= 0) {
        throw new Error('Valid price is required');
      }
      if (!formData.stock_quantity || parseInt(formData.stock_quantity) < 0) {
        throw new Error('Valid stock quantity is required');
      }
      const usingCustomCategory = formData.category === CUSTOM_CATEGORY_VALUE;
      const finalCategory = usingCustomCategory 
        ? formData.custom_category.trim()
        : formData.category;

      if (!finalCategory) {
        throw new Error(usingCustomCategory ? 'Custom category name is required' : 'Category is required');
      }

      const trimmedImage = formData.image_url ? formData.image_url.trim() : '';

      const finalUnit = (formData.unit || 'kg').trim();

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        image_url: trimmedImage || null,
        category: finalCategory,
        unit: finalUnit || 'kg',
        stock_quantity: parseInt(formData.stock_quantity),
        is_active: formData.is_active
      };

      let response;
      
      if (isEdit) {
        response = await productsAPI.updateProduct(id, productData);
        setMessage('Product updated successfully!');
      } else {
        response = await productsAPI.createProduct(productData);
        setMessage('Product created successfully!');
        
        // Reset form for new product
        setFormData({
          name: '',
          description: '',
          price: '',
          image_url: '',
          category: 'fruits',
          unit: 'kg',
          custom_category: '',
          stock_quantity: '',
          is_active: true
        });
      }

      // Redirect after success
      setTimeout(() => {
        navigate('/admin/products');
      }, 1500);

    } catch (error) {
      console.error('Error saving product:', error);
      setError(error.response?.data?.message || error.message || 'Error saving product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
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
        <div style={{ marginBottom: '2rem' }}>
          <h1>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-muted">
            {isEdit 
              ? 'Update product information and inventory'
              : 'Add a new product to your catalog'
            }
          </p>
        </div>

        {message && (
          <SuccessMessage message={message} />
        )}
        {error && (
          <ErrorMessage message={error} dismissible onClose={() => setError('')} />
        )}

        <div className="card p-4">
          <ProductForm 
            formData={formData}
            onChange={handleFormChange}
            onSubmit={handleSubmit}
            loading={loading}
            isEdit={isEdit}
          />
        </div>

        {/* Help Section */}
        <div className="card p-3 mt-3">
          <h4 style={{ marginBottom: '1rem' }}>💡 Tips for Adding Products</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <strong>Product Images</strong>
              <p style={{ fontSize: '0.875rem', margin: '0.5rem 0 0 0', color: 'var(--text-light)' }}>
                Use high-quality images with good lighting. Recommended size: 800x600px.
              </p>
            </div>
            <div>
              <strong>Pricing</strong>
              <p style={{ fontSize: '0.875rem', margin: '0.5rem 0 0 0', color: 'var(--text-light)' }}>
                Research competitor pricing. Consider your costs and desired profit margin.
              </p>
            </div>
            <div>
              <strong>Descriptions</strong>
              <p style={{ fontSize: '0.875rem', margin: '0.5rem 0 0 0', color: 'var(--text-light)' }}>
                Write clear, compelling descriptions that highlight key features and benefits.
              </p>
            </div>
          </div>
        </div>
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
    <p className="text-muted">
      {window.location.pathname.includes('edit') ? 'Loading product...' : 'Preparing form...'}
    </p>
  </div>
);

const SuccessMessage = ({ message, ...props }) => (
  <Message type="success" message={message} {...props} />
);

const ErrorMessage = ({ message, ...props }) => (
  <Message type="error" message={message} {...props} />
);

export default AddEditProduct;