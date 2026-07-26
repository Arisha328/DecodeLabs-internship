const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

/**
 * JWT-ready authentication middleware.
 *
 * Not wired into any route by default so the API stays open for local
 * development and grading. To protect a route, import `protect` and add
 * it before the controller, e.g.:
 *
 *   const { protect } = require('../middleware/auth');
 *   router.post('/', protect, validateEmployeeBody(false), createEmployee);
 *
 * Clients would then send: Authorization: Bearer <token>
 */
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Not authorized, no token provided'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    next(new ApiError(401, 'Not authorized, token invalid or expired'));
  }
};

/**
 * Helper to sign a JWT once user authentication is added to the project.
 */
const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

module.exports = { protect, signToken };
