const asyncHandler = require('express-async-handler');
const pool = require('../config/database');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const { search, category, page = 1, limit = 10 } = req.query;
  
  let query = `
    SELECT id, name, description, price, image_url, category, unit, stock_quantity, is_active, created_at
    FROM products 
    WHERE is_active = true
  `;
  let countQuery = 'SELECT COUNT(*) FROM products WHERE is_active = true';
  const params = [];
  const countParams = [];
  
  if (search) {
    query += ' AND name ILIKE $1';
    countQuery += ' AND name ILIKE $1';
    params.push(`%${search}%`);
    countParams.push(`%${search}%`);
  }
  
  if (category) {
    const paramIndex = params.length + 1;
    query += ` AND category = $${paramIndex}`;
    countQuery += ` AND category = $${countParams.length + 1}`;
    params.push(category);
    countParams.push(category);
  }
  
  // Add pagination
  const offset = (page - 1) * limit;
  query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(parseInt(limit), offset);
  
  const [productsResult, countResult] = await Promise.all([
    pool.query(query, params),
    pool.query(countQuery, countParams)
  ]);
  
  const totalProducts = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalProducts / limit);
  
  res.json({
    success: true,
    data: productsResult.rows,
    pagination: {
      current: parseInt(page),
      total: totalPages,
      count: totalProducts,
      limit: parseInt(limit)
    }
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT id, name, description, price, image_url, category, unit, stock_quantity, is_active, created_at
     FROM products WHERE id = $1 AND is_active = true`,
    [req.params.id]
  );

  if (result.rows.length > 0) {
    res.json({
      success: true,
      data: result.rows[0]
    });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, image_url, category, unit = 'kg', stock_quantity, is_active = true } = req.body;

  if (!name || !price || !category || !unit || stock_quantity === undefined) {
    res.status(400);
    throw new Error('Please add all required fields: name, price, category, unit, stock_quantity');
  }

  if (price < 0 || stock_quantity < 0) {
    res.status(400);
    throw new Error('Price and stock quantity must be non-negative');
  }

  const result = await pool.query(
    `INSERT INTO products (name, description, price, image_url, category, unit, stock_quantity, is_active) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
     RETURNING id, name, description, price, image_url, category, unit, stock_quantity, is_active, created_at`,
    [name, description, parseFloat(price), image_url, category, unit, parseInt(stock_quantity), is_active]
  );

  res.status(201).json({
    success: true,
    data: result.rows[0],
    message: 'Product created successfully'
  });
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const { name, description, price, image_url, category, unit, stock_quantity, is_active } = req.body;

  // Check if product exists
  const existingProduct = await pool.query(
    'SELECT id FROM products WHERE id = $1',
    [req.params.id]
  );

  if (existingProduct.rows.length === 0) {
    res.status(404);
    throw new Error('Product not found');
  }

  const result = await pool.query(
    `UPDATE products 
     SET name = $1, description = $2, price = $3, image_url = $4, category = $5, unit = $6,
         stock_quantity = $7, is_active = $8, updated_at = CURRENT_TIMESTAMP
     WHERE id = $9 
     RETURNING id, name, description, price, image_url, category, unit, stock_quantity, is_active, created_at`,
    [
      name, 
      description, 
      parseFloat(price), 
      image_url, 
      category, 
      unit,
      parseInt(stock_quantity), 
      is_active, 
      req.params.id
    ]
  );

  res.json({
    success: true,
    data: result.rows[0],
    message: 'Product updated successfully'
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const result = await pool.query(
    'DELETE FROM products WHERE id = $1 RETURNING id, name',
    [req.params.id]
  );

  if (result.rows.length > 0) {
    res.json({
      success: true,
      message: 'Product deleted successfully',
      data: result.rows[0]
    });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};