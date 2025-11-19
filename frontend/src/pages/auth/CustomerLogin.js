import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Message from '../../components/common/Message';

const CustomerLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    clearError();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const result = await login(formData, 'customer');
    
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  const handleDemoLogin = (role) => {
    const demoCredentials = {
      customer: { email: 'customer@test.com', password: 'customer123' },
      admin: { email: 'admin@freshharvest.com', password: 'admin123' }
    };
    
    setFormData(demoCredentials[role]);
  };

  return (
    <div className="container">
      <div className="form-container">
        <div className="text-center mb-3">
          <h2>Customer Login</h2>
          <p className="text-muted">Welcome back to FreshHarvest Organics!</p>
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
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter your email"
              required
              disabled={loading}
            />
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
                className="form-control"
                placeholder="Enter your password"
                required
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
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="loading-spinner" style={{ width: '16px', height: '16px' }}></div>
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Demo Login Buttons */}
        <div style={{ marginTop: '1.5rem' }}>
          <p className="text-center text-muted" style={{ fontSize: '0.875rem' }}>
            Quick Demo Access:
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleDemoLogin('customer')}
              className="btn btn-outline btn-sm"
              style={{ flex: 1 }}
              disabled={loading}
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin')}
              className="btn btn-outline btn-sm"
              style={{ flex: 1 }}
              disabled={loading}
            >
              Demo Admin
            </button>
          </div>
        </div>
        
        <div className="text-center mt-3">
          <p style={{ marginBottom: '0.5rem' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ fontWeight: '600' }}>
              Sign up here
            </Link>
          </p>
          <p style={{ marginBottom: '0.5rem' }}>
            Are you an admin?{' '}
            <Link to="/admin-login" style={{ fontWeight: '600' }}>
              Admin Login
            </Link>
          </p>
          <p style={{ marginBottom: '0' }}>
            <Link to="/" style={{ color: 'var(--text-light)' }}>
              ← Back to Home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CustomerLogin;