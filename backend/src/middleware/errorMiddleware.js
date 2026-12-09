// 404 Not Found handler (jab koi unknown API URL hit ho)
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

// Global error handler
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    console.error('[Server Error]:', err);
  }

  return res.status(statusCode).json({
    success: false,
    error: isProduction && statusCode === 500 ? 'Internal server error' : err.message,
  });
};

module.exports = { notFoundHandler, errorHandler };