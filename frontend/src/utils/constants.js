// Application Constants
export const APP_CONFIG = {
  name: 'FreshHarvest Organics',
  description: 'Fresh, Organic Products Delivered to Your Doorstep',
  version: '1.0.0',
  supportEmail: 'support@freshharvest.com',
};

// Product Categories
export const CUSTOM_CATEGORY_VALUE = '__custom';

export const PRODUCT_CATEGORIES = [
  { value: 'fruits', label: 'Fruits', icon: '🍎' },
  { value: 'vegetables', label: 'Vegetables', icon: '🥕' },
  { value: 'dairy', label: 'Dairy', icon: '🥛' },
  { value: 'grains', label: 'Grains', icon: '🌾' },
  { value: 'nuts', label: 'Nuts & Seeds', icon: '🥜' },
  { value: 'beverages', label: 'Beverages', icon: '🧃' },
  { value: 'poultry', label: 'Poultry', icon: '🐔' },
  { value: 'seafood', label: 'Seafood', icon: '🐟' },
  { value: 'meat', label: 'Meat', icon: '🥩' },
];

export const PRODUCT_UNITS = [
  { value: 'kg', label: 'Kilogram (kg)' },
  { value: 'g', label: 'Gram (g)' },
  { value: 'mg', label: 'Milligram (mg)' },
  { value: 'lb', label: 'Pound (lb)' },
  { value: 'oz', label: 'Ounce (oz)' },
  { value: 'l', label: 'Litre (L)' },
  { value: 'ml', label: 'Millilitre (mL)' },
  { value: 'dozen', label: 'Dozen' },
  { value: 'piece', label: 'Piece (pc)' },
  { value: 'pack', label: 'Pack' },
  { value: 'bunch', label: 'Bunch' },
  { value: 'loaf', label: 'Loaf' },
  { value: 'tray', label: 'Tray' },
  { value: 'bottle', label: 'Bottle' },
  { value: 'can', label: 'Can' },
];

// Order Statuses
export const ORDER_STATUS = {
  pending: { label: 'Pending', color: '#f57c00', bgColor: '#fff3e0' },
  confirmed: { label: 'Confirmed', color: '#1976d2', bgColor: '#e3f2fd' },
  shipped: { label: 'Shipped', color: '#7b1fa2', bgColor: '#f3e5f5' },
  delivered: { label: 'Delivered', color: '#388e3c', bgColor: '#e8f5e8' },
  cancelled: { label: 'Cancelled', color: '#d32f2f', bgColor: '#ffebee' },
};

// User Roles
export const USER_ROLES = {
  admin: 'admin',
  customer: 'customer',
};

// Payment Methods
export const PAYMENT_METHODS = [
  { value: 'card', label: 'Credit/Debit Card', icon: '💳' },
  { value: 'paypal', label: 'PayPal', icon: '🔵' },
  { value: 'cash', label: 'Cash on Delivery', icon: '💵' },
];

// API Configuration
export const API_CONFIG = {
  timeout: 10000,
  retries: 3,
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  token: 'token',
  user: 'user',
  cart: 'freshharvest_cart',
  theme: 'freshharvest_theme',
};

// Form Validation
export const VALIDATION = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  password: {
    minLength: 6,
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/,
  },
  phone: /^\+?[\d\s-()]{10,}$/,
};

// Pagination
export const PAGINATION = {
  defaultPage: 1,
  defaultLimit: 10,
  limits: [10, 25, 50, 100],
};

// Currency
export const CURRENCY = {
  symbol: '₹',
  code: 'INR',
  locale: 'en-IN',
};

export default {
  APP_CONFIG,
  PRODUCT_CATEGORIES,
  PRODUCT_UNITS,
  CUSTOM_CATEGORY_VALUE,
  ORDER_STATUS,
  USER_ROLES,
  PAYMENT_METHODS,
  API_CONFIG,
  STORAGE_KEYS,
  VALIDATION,
  PAGINATION,
  CURRENCY,
};