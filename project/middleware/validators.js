const { body, validationResult } = require('express-validator');

/**
 * Runs after a validator chain. Collects any express-validator
 * errors into the { field, message } shape the frontend expects
 * and short-circuits the request with a 422 response.
 */
function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array({ onlyFirstError: true }).map((e) => ({
      field: e.path,
      message: e.msg
    }));
    return res.status(422).json({ success: false, message: 'Please fix the highlighted fields.', errors });
  }
  next();
}

const registerValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required.')
    .isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.')
    .escape(),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('confirmPassword')
    .notEmpty().withMessage('Please confirm your password.')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match.'),
  handleValidation
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required.'),
  handleValidation
];

const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.')
    .escape(),
  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Enter a valid email address.')
    .normalizeEmail(),
  handleValidation
];

module.exports = { registerValidator, loginValidator, updateProfileValidator };
