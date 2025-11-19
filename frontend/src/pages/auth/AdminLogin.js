import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Message from '../../components/common/Message';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/admin/dashboard';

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
    
    const result = await login(formData, 'admin');
    
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  const handleDemoLogin = () => {
    setFormData({
      email: 'admin@freshharvest.com',
      password: 'admin123'
    });
  };

  return (
    <div className="container">
      <div className="form-container">
        <div className="text-center mb-3">
          <h2>Admin Login</h2>
          <p className="text-muted">Access the administration panel</p>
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
            <label htmlFor="email">Admin Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="form-control"
              placeholder="admin@freshharvest.com"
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
                placeholder="Enter admin password"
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
              'Login as Admin'
            )}
          </button>
        </form>

        {/* Demo Login Button */}
        <div style={{ marginTop: '1.5rem' }}>
          <button
            type="button"
            onClick={handleDemoLogin}
            className="btn btn-outline w-100"
            disabled={loading}
          >
            Use Demo Admin Credentials
          </button>
        </div>
        
        <div className="text-center mt-3">
          <p style={{ marginBottom: '0.5rem' }}>
            Customer?{' '}
            <Link to="/customer-login" style={{ fontWeight: '600' }}>
              Customer Login
            </Link>
          </p>
          <p style={{ marginBottom: '0' }}>
            <Link to="/" style={{ color: 'var(--text-light)' }}>
              ← Back to Home
            </Link>
          </p>
        </div>

        {/* Security Notice */}
        <div style={{ 
          marginTop: '2rem', 
          padding: '1rem',
          background: 'var(--warning-light)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--warning-color)'
        }}>
          <h4 style={{ 
            fontSize: '0.875rem', 
            color: 'var(--warning-color)',
            margin: '0 0 0.5rem 0'
          }}>
            🔒 Security Notice
          </h4>
          <p style={{ 
            fontSize: '0.75rem', 
            color: 'var(--warning-color)',
            margin: 0,
            opacity: 0.9
          }}>
            This area is restricted to authorized personnel only. 
            Unauthorized access is prohibited.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;