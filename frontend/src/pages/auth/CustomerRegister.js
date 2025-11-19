import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Message from '../../components/common/Message';

const CustomerRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  
  const { register, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    clearError();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear specific validation error when user types
    if (validationErrors[name]) {
      setValidationErrors({
        ...validationErrors,
        [name]: ''
      });
    }
    
    if (error) clearError();
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const result = await register({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password
    });
    
    if (result.success) {
      navigate('/');
    }
  };

  const getFieldError = (fieldName) => {
    return validationErrors[fieldName] || '';
  };

  return (
    <div className="container">
      <div className="form-container">
        <div className="text-center mb-3">
          <h2>Create Account</h2>
          <p className="text-muted">Join FreshHarvest Organics today!</p>
        </div>
        
        {error && (
          <ErrorMessage 
            message={error} 
            dismissible 
            onClose={clearError}
          />
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`form-control ${getFieldError('name') ? 'error' : ''}`}
              placeholder="Enter your full name"
              disabled={loading}
            />
            {getFieldError('name') && (
              <div className="text-error" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {getFieldError('name')}
              </div>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`form-control ${getFieldError('email') ? 'error' : ''}`}
              placeholder="Enter your email"
              disabled={loading}
            />
            {getFieldError('email') && (
              <div className="text-error" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {getFieldError('email')}
              </div>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`form-control ${getFieldError('password') ? 'error' : ''}`}
                placeholder="Enter password (min 6 characters)"
                disabled={loading}
                style={{ paddingRight: '2.5rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-light)'
                }}
                disabled={loading}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {getFieldError('password') && (
              <div className="text-error" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {getFieldError('password')}
              </div>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={`form-control ${getFieldError('confirmPassword') ? 'error' : ''}`}
              placeholder="Confirm your password"
              disabled={loading}
            />
            {getFieldError('confirmPassword') && (
              <div className="text-error" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {getFieldError('confirmPassword')}
              </div>
            )}
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="loading-spinner" style={{ width: '16px', height: '16px' }}></div>
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>
        
        <div className="text-center mt-3">
          <p style={{ marginBottom: '0.5rem' }}>
            Already have an account?{' '}
            <Link to="/customer-login" style={{ fontWeight: '600' }}>
              Login here
            </Link>
          </p>
          <p style={{ marginBottom: '0' }}>
            <Link to="/" style={{ color: 'var(--text-light)' }}>
              ← Back to Home
            </Link>
          </p>
        </div>

        {/* Benefits Section */}
        <div style={{ 
          marginTop: '2rem', 
          padding: '1rem',
          background: 'var(--background-light)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border-light)'
        }}>
          <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Benefits of Joining:</h4>
          <ul style={{ 
            fontSize: '0.875rem', 
            color: 'var(--text-light)',
            paddingLeft: '1.25rem',
            margin: 0
          }}>
            <li>Fast and secure checkout</li>
            <li>Order tracking and history</li>
            <li>Personalized recommendations</li>
            <li>Exclusive member discounts</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CustomerRegister;