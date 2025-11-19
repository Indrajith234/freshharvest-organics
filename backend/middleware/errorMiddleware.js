const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error('Error:', err);

  // PostgreSQL duplicate key error
  if (err.code === '23505') {
    const message = 'Duplicate field value entered';
    error = { message, success: false };
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    const message = 'Resource not found';
    error = { message, success: false };
  }

  // PostgreSQL check violation
  if (err.code === '23514') {
    const message = 'Invalid data provided';
    error = { message, success: false };
  }

  res.status(error.statusCode || res.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = { errorHandler };