/**
 * server.js
 * Application entry point. Responsible for:
 *   - creating the Express app
 *   - wiring global middleware (CORS, JSON body parsing, static files)
 *   - mounting API routes under /api
 *   - serving the frontend
 *   - registering the 404 and centralized error handlers (must be LAST)
 *   - starting the HTTP server
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

const config = require('./config/config');
const apiRoutes = require('./routes');
const employeeModel = require('./models/employeeModel');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorHandler');

const app = express();

// ---------- Global Middleware ----------
app.use(cors());
app.use(express.json()); // parse application/json bodies
app.use(express.urlencoded({ extended: true })); // parse form submissions

// Serve the frontend (HTML/CSS/JS) from the public folder.
app.use(express.static(path.join(__dirname, 'public')));

// ---------- API Routes ----------
app.use(config.apiPrefix, apiRoutes);

// ---------- Frontend fallback ----------
// Any non-API GET request that doesn't match a static file falls back to
// the SPA-style index page (index.html lives in /public).
app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith(config.apiPrefix)) return next();
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---------- Error Handling (must be registered last) ----------
app.use(notFoundHandler);
app.use(globalErrorHandler);

// ---------- Seed sample data & start server ----------
employeeModel.seed();

app.listen(config.port, () => {
  console.log('='.repeat(50));
  console.log(`  Employee Management System API`);
  console.log(`  Environment: ${config.env}`);
  console.log(`  Server running at: http://localhost:${config.port}`);
  console.log(`  API base:          http://localhost:${config.port}${config.apiPrefix}`);
  console.log('='.repeat(50));
});

module.exports = app;
