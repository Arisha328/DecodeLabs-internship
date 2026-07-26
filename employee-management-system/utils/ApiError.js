/**
 * ApiError.js
 * Custom error class used throughout the app so that controllers can simply
 * `throw new ApiError(...)` and let the centralized error middleware
 * (middleware/errorHandler.js) turn it into a proper JSON response.
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code to respond with
   * @param {string} message - Error message shown to the client
   * @param {Object} errors - Optional field-level error details
   */
  constructor(statusCode, message, errors = {}) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true; // distinguishes expected errors from bugs

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
