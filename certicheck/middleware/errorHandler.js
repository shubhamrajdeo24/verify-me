// ════════════════════════════════════════
// CertiCheck — Error Handler Middleware
// middleware/errorHandler.js
// BSc CS Project · Sonai College · 2025
// ════════════════════════════════════════

const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      error: messages.join(', ')
    });
  }

  // Mongoose Duplicate Key (certId already exists)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      error: `Certificate with this ${field} already exists`
    });
  }

  // Mongoose CastError (invalid ObjectId etc.)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: 'Invalid data format'
    });
  }

  // Default 500 error
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
};

module.exports = errorHandler;

