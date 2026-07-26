/**
 * apiResponse.js
 * Small helper functions that guarantee every response sent from this API
 * follows the exact same JSON shape, as required by the project spec:
 *
 * Success -> { success: true,  message, data }
 * Error   -> { success: false, message, errors }
 */

/**
 * Send a success response.
 * @param {import('express').Response} res
 * @param {number} statusCode - HTTP status code (200, 201, ...)
 * @param {string} message - Human readable success message
 * @param {*} data - Payload to return to the client (object, array, etc.)
 */
function sendSuccess(res, statusCode = 200, message = 'Success', data = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

/**
 * Send an error response.
 * @param {import('express').Response} res
 * @param {number} statusCode - HTTP status code (400, 404, 409, 500, ...)
 * @param {string} message - Human readable error message
 * @param {Object} errors - Field-level error details, e.g. { email: 'Invalid email' }
 */
function sendError(res, statusCode = 500, message = 'Something went wrong', errors = {}) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

module.exports = { sendSuccess, sendError };
