import React from 'react';
import { CURRENCY } from '../../utils/constants';

const formatter = new Intl.NumberFormat(CURRENCY.locale, {
  style: 'currency',
  currency: CURRENCY.code
});

const StatsCard = ({ 
  title, 
  value, 
  icon, 
  color = 'primary',
  trend,
  subtitle 
}) => {
  const colorStyles = {
    primary: { background: 'var(--primary-color)', color: 'white' },
    success: { background: 'var(--success-color)', color: 'white' },
    warning: { background: 'var(--warning-color)', color: 'white' },
    info: { background: 'var(--info-color)', color: 'white' },
    secondary: { background: 'var(--secondary-color)', color: 'white' }
  };

  const style = colorStyles[color] || colorStyles.primary;

  return (
    <div 
      className="card" 
      style={{ 
        position: 'relative', 
        overflow: 'hidden',
        background: style.background,
        color: style.color,
        boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
        border: 'none'
      }}
    >
      <div style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h3 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              margin: '0 0 0.5rem 0',
              color: style.color
            }}>
              {value}
            </h3>
            <p style={{ 
              margin: 0, 
              fontWeight: '600',
              color: style.color,
              opacity: 0.9
            }}>
              {title}
            </p>
            {subtitle && (
              <p style={{ 
                margin: '0.25rem 0 0 0', 
                fontSize: '0.875rem',
                color: style.color,
                opacity: 0.8
              }}>
                {subtitle}
              </p>
            )}
          </div>
          
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem'
          }}>
            {icon}
          </div>
        </div>

        {trend && (
          <div style={{ 
            marginTop: '1rem',
            padding: '0.5rem',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: 'var(--radius)',
            fontSize: '0.875rem'
          }}>
            {trend}
          </div>
        )}
      </div>

      {/* Background accent */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        background: 'rgba(255,255,255,0.4)'
      }}></div>
    </div>
  );
};

// Pre-styled stat cards for common metrics
export const TotalProductsCard = ({ count, trend }) => (
  <StatsCard
    title="Total Products"
    value={count || 0}
    icon="🛍️"
    color="primary"
    trend={trend}
  />
);

export const TotalOrdersCard = ({ count, trend }) => (
  <StatsCard
    title="Total Orders"
    value={count || 0}
    icon="📦"
    color="success"
    trend={trend}
  />
);

export const TotalCustomersCard = ({ count, trend }) => (
  <StatsCard
    title="Total Customers"
    value={count || 0}
    icon="👥"
    color="info"
    trend={trend}
  />
);

export const RevenueCard = ({ amount, trend }) => (
  <StatsCard
    title="Total Revenue"
    value={formatter.format(amount || 0)}
    icon="💰"
    color="warning"
    trend={trend}
    subtitle="This month"
  />
);

export default StatsCard;