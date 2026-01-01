/**
 * Error view helper
 * Formats error responses consistently
 */
class ErrorView {
  static format(error, statusCode = 500) {
    return {
      error: {
        message: error.message || 'Internal Server Error',
        statusCode,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      }
    };
  }

  static validation(errors) {
    return {
      error: {
        message: 'Validation failed',
        statusCode: 400,
        errors
      }
    };
  }
}

module.exports = ErrorView;

