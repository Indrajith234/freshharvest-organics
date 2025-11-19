import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersAPI } from '../../utils/api';
import Message from '../../components/common/Message';
import Loader from '../../components/common/Loader';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getProfile();
      setProfile(response.data.data);
      setFormData({
        name: response.data.data.name,
        email: response.data.data.email,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile information.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear messages when user starts typing
    if (message) setMessage('');
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    // Validate passwords if changing password
    if (formData.newPassword) {
      if (formData.newPassword.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        setError('New passwords do not match.');
        return;
      }
      if (!formData.currentPassword) {
        setError('Current password is required to set a new password.');
        return;
      }
    }

    try {
      setLoading(true);
      
      const updateData = {
        name: formData.name,
        email: formData.email
      };

      // Only include password fields if changing password
      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      const response = await usersAPI.updateProfile(updateData);
      
      setProfile(response.data.data);
      updateUser(response.data.data);
      setMessage('Profile updated successfully!');
      setEditing(false);
      
      // Clear password fields
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(error.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setFormData({
      name: profile.name,
      email: profile.email,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setError('');
    setMessage('');
  };

  if (loading && !profile) {
    return <Loader text="Loading profile..." />;
  }

  if (!profile) {
    return (
      <div className="container">
        <div className="card p-4 text-center">
          <ErrorMessage message={error || 'Profile not found'} />
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>My Profile</h1>
          <p className="text-muted">
            Manage your account information and preferences
          </p>
        </div>

        {message && (
          <SuccessMessage message={message} dismissible onClose={() => setMessage('')} />
        )}
        {error && (
          <ErrorMessage message={error} dismissible onClose={() => setError('')} />
        )}

        <div className="card p-4">
          {!editing ? (
            // View Mode
            <div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'flex-start',
                marginBottom: '2rem'
              }}>
                <div>
                  <h2 style={{ marginBottom: '0.5rem' }}>{profile.name}</h2>
                  <p className="text-muted">{profile.email}</p>
                </div>
                <button 
                  onClick={() => setEditing(true)}
                  className="btn btn-primary"
                >
                  ✏️ Edit Profile
                </button>
              </div>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                <div>
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Account Information</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                    <div>
                      <strong>Member Since:</strong>
                    </div>
                    <div>
                      {new Date(profile.created_at).toLocaleDateString()}
                    </div>
                    
                    <div>
                      <strong>Account Type:</strong>
                    </div>
                    <div>
                      <span className={`status-badge ${profile.user_type === 'admin' ? 'status-active' : 'status-pending'}`}>
                        {profile.user_type === 'admin' ? 'Administrator' : 'Customer'}
                      </span>
                    </div>
                    
                    <div>
                      <strong>Status:</strong>
                    </div>
                    <div>
                      <span className={`status-badge ${profile.is_active ? 'status-active' : 'status-inactive'}`}>
                        {profile.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Account Features</h3>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>🛒</span>
                      <span>Shopping cart and order management</span>
                    </li>
                    <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>📦</span>
                      <span>Order history and tracking</span>
                    </li>
                    <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>🔐</span>
                      <span>Secure authentication</span>
                    </li>
                    <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>📧</span>
                      <span>Email notifications</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            // Edit Mode
            <form onSubmit={handleSubmit}>
              <h3 style={{ marginBottom: '1.5rem' }}>Edit Profile</h3>
              
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                    disabled={loading}
                  />
                </div>

                <div>
                  <h4 style={{ marginBottom: '1rem', color: 'var(--text-light)' }}>Change Password (Optional)</h4>
                  
                  <div className="form-group">
                    <label htmlFor="currentPassword">Current Password</label>
                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="Enter current password to change"
                      disabled={loading}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="newPassword">New Password</label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="Enter new password (min 6 characters)"
                      disabled={loading}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm New Password</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="Confirm new password"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="loading-spinner" style={{ width: '16px', height: '16px' }}></div>
                      Updating...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
                
                <button 
                  type="button" 
                  onClick={handleCancel}
                  className="btn btn-outline"
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper components
const SuccessMessage = ({ message, ...props }) => (
  <Message type="success" message={message} {...props} />
);

const ErrorMessage = ({ message, ...props }) => (
  <Message type="error" message={message} {...props} />
);

export default Profile;