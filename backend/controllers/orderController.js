const asyncHandler = require('express-async-handler');
const pool = require('../config/database');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { items, shipping_address, payment_method = 'card' } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('Order items are required');
  }

  if (!shipping_address) {
    res.status(400);
    throw new Error('Shipping address is required');
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Calculate total amount and validate products
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const productResult = await client.query(
        'SELECT id, name, price, stock_quantity FROM products WHERE id = $1 AND is_active = true',
        [item.product_id]
      );

      if (productResult.rows.length === 0) {
        throw new Error(`Product not found: ${item.product_id}`);
      }

      const product = productResult.rows[0];

      if (product.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stock_quantity}`);
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        product_id: item.product_id,
        quantity: item.quantity,
        price: product.price,
        item_total: itemTotal
      });
    }

    // Create order
    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, shipping_address, payment_method) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, user_id, total_amount, status, shipping_address, payment_method, created_at`,
      [req.user.id, totalAmount, shipping_address, payment_method]
    );

    const order = orderResult.rows[0];

    // Create order items and update product stock
    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price) 
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.product_id, item.quantity, item.price]
      );

      // Update product stock
      await client.query(
        'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    await client.query('COMMIT');

    // Get complete order details
    const orderDetailsResult = await pool.query(
      `SELECT o.*, 
              json_agg(
                json_build_object(
                  'id', oi.id,
                  'product_id', oi.product_id,
                  'product_name', p.name,
                  'quantity', oi.quantity,
                  'price', oi.price,
                  'unit', p.unit,
                  'total', oi.quantity * oi.price
                )
              ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.id = $1
       GROUP BY o.id`,
      [order.id]
    );

    res.status(201).json({
      success: true,
      data: orderDetailsResult.rows[0],
      message: 'Order created successfully'
    });

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

// @desc    Get user orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  const ordersResult = await pool.query(
    `SELECT o.*, 
            json_agg(
              json_build_object(
                'id', oi.id,
                'product_id', oi.product_id,
                'product_name', p.name,
                'product_image', p.image_url,
                'quantity', oi.quantity,
                'price', oi.price,
                'unit', p.unit,
                'total', oi.quantity * oi.price
              )
            ) FILTER (WHERE oi.id IS NOT NULL) as items
     FROM orders o
     LEFT JOIN order_items oi ON o.id = oi.order_id
     LEFT JOIN products p ON oi.product_id = p.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.created_at DESC
     LIMIT $2 OFFSET $3`,
    [req.user.id, parseInt(limit), offset]
  );

  const countResult = await pool.query(
    'SELECT COUNT(*) FROM orders WHERE user_id = $1',
    [req.user.id]
  );

  const totalOrders = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalOrders / limit);

  res.json({
    success: true,
    data: ordersResult.rows,
    pagination: {
      current: parseInt(page),
      total: totalPages,
      count: totalOrders,
      limit: parseInt(limit)
    }
  });
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT o.*, u.name as user_name, u.email as user_email,
           json_agg(
             json_build_object(
               'id', oi.id,
               'product_id', oi.product_id,
               'product_name', p.name,
               'product_image', p.image_url,
               'quantity', oi.quantity,
               'price', oi.price,
               'unit', p.unit,
               'total', oi.quantity * oi.price
             )
           ) as items
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    LEFT JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN products p ON oi.product_id = p.id
  `;

  let countQuery = `
    SELECT COUNT(*) 
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
  `;

  const params = [];
  const countParams = [];

  if (status) {
    query += ` WHERE o.status = $1`;
    countQuery += ` WHERE o.status = $1`;
    params.push(status);
    countParams.push(status);
  }

  query += ` GROUP BY o.id, u.id ORDER BY o.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(parseInt(limit), offset);

  const [ordersResult, countResult] = await Promise.all([
    pool.query(query, params),
    pool.query(countQuery, countParams)
  ]);

  const totalOrders = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalOrders / limit);

  res.json({
    success: true,
    data: ordersResult.rows,
    pagination: {
      current: parseInt(page),
      total: totalPages,
      count: totalOrders,
      limit: parseInt(limit)
    }
  });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private (user owns order) / Admin
const getOrderById = asyncHandler(async (req, res) => {
  const orderId = req.params.id;

  const result = await pool.query(
    `SELECT o.*, 
            u.name as user_name,
            u.email as user_email,
            json_agg(
              json_build_object(
                'id', oi.id,
                'product_id', oi.product_id,
                'product_name', p.name,
                'product_image', p.image_url,
                'quantity', oi.quantity,
                'price', oi.price,
                'unit', p.unit,
                'total', oi.quantity * oi.price
              )
            ) FILTER (WHERE oi.id IS NOT NULL) as items
     FROM orders o
     LEFT JOIN users u ON o.user_id = u.id
     LEFT JOIN order_items oi ON o.id = oi.order_id
     LEFT JOIN products p ON oi.product_id = p.id
     WHERE o.id = $1
     GROUP BY o.id, u.id`,
    [orderId]
  );

  if (result.rows.length === 0) {
    res.status(404);
    throw new Error('Order not found');
  }

  const order = result.rows[0];

  if (req.user.user_type !== 'admin' && order.user_id !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.json({
    success: true,
    data: order
  });
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!status) {
    res.status(400);
    throw new Error('Status is required');
  }

  const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }

  const result = await pool.query(
    `UPDATE orders 
     SET status = $1, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $2 
     RETURNING id, status, total_amount, user_id`,
    [status, req.params.id]
  );

  if (result.rows.length === 0) {
    res.status(404);
    throw new Error('Order not found');
  }

  res.json({
    success: true,
    data: result.rows[0],
    message: 'Order status updated successfully'
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrders,
  getOrderById,
  updateOrderStatus,
};