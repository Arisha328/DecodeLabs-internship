/**
 * routes/index.js
 * Central router aggregator. server.js only needs to know about this one
 * file; new resource routers can be added here without touching server.js.
 */
const express = require('express');
const router = express.Router();

const employeeRoutes = require('./employeeRoutes');

// Simple health check endpoint, useful for uptime monitoring.
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is healthy',
    data: { timestamp: new Date().toISOString() },
  });
});

router.use('/employees', employeeRoutes);

module.exports = router;
