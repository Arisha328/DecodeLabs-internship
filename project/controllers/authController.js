const jwt = require('jsonwebtoken');
const User = require('../models/User');

const COOKIE_NAME = 'token';

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

function cookieOptions(rememberMe) {
  const days = rememberMe ? 30 : 7;
  return {
    httpOnly: true, // not readable by client-side JS — mitigates XSS token theft
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'lax', // CSRF hardening while still working for top-level navigation
    maxAge: days * 24 * 60 * 60 * 1000,
    path: '/'
  };
}

/**
 * POST /api/register
 * Creates a new user with a bcrypt-hashed password (hashed in the
 * User model's pre-save hook) and immediately logs them in.
 */
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Please fix the highlighted fields.',
        errors: [{ field: 'email', message: 'That email is already registered.' }]
      });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    res.cookie(COOKIE_NAME, token, cookieOptions(false));
    res.status(201).json({ success: true, message: 'Account created successfully.', user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/login
 * Verifies credentials against the stored bcrypt hash and issues a
 * fresh JWT in an httpOnly cookie.
 */
async function login(req, res, next) {
  try {
    const { email, password, rememberMe } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    res.cookie(COOKIE_NAME, token, cookieOptions(Boolean(rememberMe)));

    res.status(200).json({ success: true, message: 'Logged in successfully.', user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/logout
 * Clears the session cookie. Idempotent — safe to call even if the
 * caller was already logged out.
 */
function logout(req, res) {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(false), maxAge: undefined });
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
}

module.exports = { register, login, logout };
