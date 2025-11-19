const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { generateToken } = require('../utils/generateToken');

// @desc    Register customer
// @route   POST /api/auth/customer/register
// @access  Public
const registerCustomer = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please add all fields');
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  // Check if user exists
  const userExists = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (userExists.rows.length > 0) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create user
  const result = await pool.query(
    `INSERT INTO users (name, email, password, user_type) 
     VALUES ($1, $2, $3, $4) 
     RETURNING id, name, email, user_type, created_at`,
    [name, email, hashedPassword, 'customer']
  );

  if (result.rows.length > 0) {
    const user = result.rows[0];
    res.status(201).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        user_type: user.user_type,
        token: generateToken(user.id),
      }
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Authenticate customer
// @route   POST /api/auth/customer/login
// @access  Public
const loginCustomer = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please add email and password');
  }

  // Check for user email
  const result = await pool.query(
    `SELECT id, name, email, password, user_type, is_active 
     FROM users WHERE email = $1 AND user_type = 'customer'`,
    [email]
  );

  if (result.rows.length > 0) {
    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (isMatch) {
      if (!user.is_active) {
        res.status(401);
        throw new Error('Account is deactivated');
      }

      res.json({
        success: true,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          user_type: user.user_type,
          token: generateToken(user.id),
        }
      });
      return;
    }
  }

  // If we get here, credentials are invalid
  res.status(401);
  throw new Error('Invalid email or password');
});

// @desc    Authenticate admin
// @route   POST /api/auth/admin/login
// @access  Public
const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please add email and password');
  }

  // Check for admin email
  const result = await pool.query(
    `SELECT id, name, email, password, user_type, is_active 
     FROM users WHERE email = $1 AND user_type = 'admin'`,
    [email]
  );

  if (result.rows.length > 0) {
    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (isMatch) {
      if (!user.is_active) {
        res.status(401);
        throw new Error('Admin account is deactivated');
      }

      res.json({
        success: true,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          user_type: user.user_type,
          token: generateToken(user.id),
        }
      });
      return;
    }
  }

  // If we get here, credentials are invalid
  res.status(401);
  throw new Error('Invalid admin credentials');
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: req.user
  });
});

module.exports = {
  registerCustomer,
  loginCustomer,
  loginAdmin,
  getProfile,
};