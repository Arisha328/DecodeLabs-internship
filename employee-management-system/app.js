require('dotenv').config();
require('express-async-errors'); // allows async controller errors to flow to errorHandler without try/catch

const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const employeeRoutes = require('./routes/employeeRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// ---------- Database ----------
connectDB();

// ---------- Security & core middleware ----------
app.use(
  helmet({
    contentSecurityPolicy: false, // relaxed for the bundled static dashboard; tighten in production
  })
);
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Basic API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// ---------- Static frontend ----------
app.use(express.static(path.join(__dirname, 'public')));

// ---------- API routes ----------
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy', timestamp: new Date().toISOString() });
});
app.use('/api/employees', employeeRoutes);

// ---------- Serve the SPA for any non-API GET request ----------
app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) return next();
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---------- 404 + central error handler ----------
app.use('/api', notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`   Dashboard:  http://localhost:${PORT}`);
  console.log(`   API base:   http://localhost:${PORT}/api/employees`);
});

module.exports = app;
