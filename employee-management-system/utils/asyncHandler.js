/**
 * asyncHandler.js
 * Wraps an async Express route/controller function so that any rejected
 * promise (thrown error) is automatically forwarded to next(err), instead
 * of requiring a try/catch block in every single controller function.
 *
 * Usage:
 *   router.get('/', asyncHandler(controller.getAll));
 */
function asyncHandler(fn) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
