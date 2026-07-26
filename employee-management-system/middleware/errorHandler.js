/**
 * errorHandler.js
 * Centralized error-handling middleware. Any error thrown (or passed via
 * next(err)) anywhere in the app ends up here, guaranteeing a single,
 * consistent JSON error shape across the whole API.
 */
const { sendError } = require('../utils/apiResponse');

/**
 * 404 handler for routes that don't match anything.
 * Must be registered AFTER all real routes.
 */
function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`, {});
}

/**
 * Global error handler. Must be registered LAST (after notFoundHandler),
 * and must keep the (err, req, res, next) 4-argument signature so Express
 * recognizes it as an error-handling middleware.
 */
// eslint-disable-next-line no-unused-vars
function globalErrorHandler(err, req, res, next) {
  // Log full error server-side for debugging (never expose stack to client).
  console.error(`[ERROR] ${req.method} ${req.originalUrl} ->`, err);

  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal Server Error';
  const errors = err.errors || {};

  return sendError(res, statusCode, message, errors);
}

module.exports = { notFoundHandler, globalErrorHandler };
