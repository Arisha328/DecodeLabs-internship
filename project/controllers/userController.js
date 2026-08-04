const User = require('../models/User');

/**
 * GET /api/dashboard
 * A protected endpoint that returns the current user plus a small
 * summary payload the dashboard UI renders directly from real
 * account data (no fabricated backend state).
 */
async function getDashboard(req, res, next) {
  try {
    res.status(200).json({
      success: true,
      user: req.user.toSafeJSON(),
      summary: {
        accountCreated: req.user.createdAt,
        lastUpdated: req.user.updatedAt
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/profile
 * Returns the authenticated user's profile. Also used by the
 * frontend as a lightweight "am I logged in" check.
 */
async function getProfile(req, res, next) {
  try {
    res.status(200).json({ success: true, user: req.user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/profile
 * Updates the authenticated user's name and/or email.
 */
async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body;

    if (email && email.toLowerCase() !== req.user.email) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'Please fix the highlighted fields.',
          errors: [{ field: 'email', message: 'That email is already in use.' }]
        });
      }
    }

    if (name) req.user.name = name;
    if (email) req.user.email = email;

    await req.user.save();

    res.status(200).json({ success: true, message: 'Profile updated successfully.', user: req.user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboard, getProfile, updateProfile };
