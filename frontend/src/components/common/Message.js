import React from 'react';

const Message = ({ 
  type = 'info', 
  message, 
  onClose, 
  showIcon = true,
  dismissible = false 
}) => {
  if (!message) return null;

  const alertConfig = {
    success: {
      className: 'alert alert-success',
      icon: '✅'
    },
    error: {
      className: 'alert alert-error',
      icon: '❌'
    },
    warning: {
      className: 'alert alert-warning',
      icon: '⚠️'
    },
    info: {
      className: 'alert alert-info',
      icon: 'ℹ️'
    }
  };

  const config = alertConfig[type] || alertConfig.info;

  return (
    <div className={config.className}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        {showIcon && (
          <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>
            {config.icon}
          </span>
        )}
        <div style={{ flex: 1 }}>
          {message}
        </div>
        {dismissible && onClose && (
          <button 
            onClick={onClose}
            style={{ 
              background: 'none', 
              border: 'none', 
              fontSize: '1.2rem', 
              cursor: 'pointer',
              padding: 0,
              marginLeft: '0.5rem',
              opacity: '0.7'
            }}
            aria-label="Close message"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};

export const SuccessMessage = ({ message, ...props }) => (
  <Message type="success" message={message} {...props} />
);

export const ErrorMessage = ({ message, ...props }) => (
  <Message type="error" message={message} {...props} />
);

export const WarningMessage = ({ message, ...props }) => (
  <Message type="warning" message={message} {...props} />
);

export const InfoMessage = ({ message, ...props }) => (
  <Message type="info" message={message} {...props} />
);

export default Message;