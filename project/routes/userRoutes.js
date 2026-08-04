const express = require('express');
const router = express.Router();

const { getDashboard, getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { updateProfileValidator } = require('../middleware/validators');

router.get('/dashboard', protect, getDashboard);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfileValidator, updateProfile);

module.exports = router;
