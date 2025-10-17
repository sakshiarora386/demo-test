/**
 * Global error handling middleware
 * @param {Error} err - Error object
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware function
 */
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // Default error values
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const errorCode = err.code || 'INTERNAL_ERROR';
  
  // Log the error with request details
  console.error(`Error ${statusCode} (${errorCode}): ${message} - ${req.method} ${req.originalUrl}`);
  
  // Send structured error response
  res.status(statusCode).json({
    error: {
      message,
      code: errorCode,
      status: statusCode,
      path: req.originalUrl,
      timestamp: new Date().toISOString(),
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};

module.exports = { errorHandler };