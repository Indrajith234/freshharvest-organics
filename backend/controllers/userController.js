const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: req.user
  });
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const { name, email, currentPassword, newPassword } = req.body;

  if (!name && !email && !newPassword) {
    res.status(400);
    throw new Error('Please provide data to update');
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Get current user data
    const currentUser = await client.query(
      'SELECT * FROM users WHERE id = $1',
      [req.user.id]
    );

    if (currentUser.rows.length === 0) {
      res.status(404);
      throw new Error('User not found');
    }

    const user = currentUser.rows[0];
    const updates = [];
    const params = [];
    let paramCount = 1;

    // Update name if provided
    if (name) {
      updates.push(`name = $${paramCount}`);
      params.push(name);
      paramCount++;
    }

    // Update email if provided
    if (email && email !== user.email) {
      // Check if email already exists
      const emailCheck = await client.query(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email, req.user.id]
      );

      if (emailCheck.rows.length > 0) {
        res.status(400);
        throw new Error('Email already exists');
      }

      updates.push(`email = $${paramCount}`);
      params.push(email);
      paramCount++;
    }

    // Update password if provided
    if (newPassword) {
      if (!currentPassword) {
        res.status(400);
        throw new Error('Current password is required to set new password');
      }

      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) {
        res.status(400);
        throw new Error('Current password is incorrect');
      }

      if (newPassword.length < 6) {
        res.status(400);
        throw new Error('New password must be at least 6 characters');
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);

      updates.push(`password = $${paramCount}`);
      params.push(hashedPassword);
      paramCount++;
    }

    if (updates.length === 0) {
      res.status(400);
      throw new Error('No valid fields to update');
    }

    params.push(req.user.id);
    const query = `UPDATE users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramCount} RETURNING id, name, email, user_type, created_at`;

    const result = await client.query(query, params);

    await client.query('COMMIT');

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Profile updated successfully'
    });

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

// @desc    Get all users (Admin)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, user_type } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT id, name, email, user_type, is_active, created_at, updated_at
    FROM users 
    WHERE 1=1
  `;
  let countQuery = 'SELECT COUNT(*) FROM users WHERE 1=1';
  const params = [];
  const countParams = [];

  if (user_type) {
    query += ` AND user_type = $${params.length + 1}`;
    countQuery += ` AND user_type = $${countParams.length + 1}`;
    params.push(user_type);
    countParams.push(user_type);
  }

  query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(parseInt(limit), offset);

  const [usersResult, countResult] = await Promise.all([
    pool.query(query, params),
    pool.query(countQuery, countParams)
  ]);

  const totalUsers = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalUsers / limit);

  res.json({
    success: true,
    data: usersResult.rows,
    pagination: {
      current: parseInt(page),
      total: totalPages,
      count: totalUsers,
      limit: parseInt(limit)
    }
  });
});

module.exports = {
  getUserProfile,
  updateUserProfile,
  getUsers,
};