require('dotenv').config();

const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Database ---------------------------------------------------
connectDB();

// --- Core middleware ---------------------------------------------
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"]
      }
    }
  })
);

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || true,
    credentials: true
  })
);

app.use(express.json({ limit: '10kb' })); // small limit — auth payloads are tiny
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());
app.use(mongoSanitize()); // strips $ and . from user input to block NoSQL injection

// --- Static assets + views ---------------------------------------
app.use(express.static(path.join(__dirname, 'public')));

// --- API routes ----------------------------------------------------
app.use('/api', authRoutes);
app.use('/api', userRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy.' });
});

app.use('/api', notFound);

// --- HTML page routes ----------------------------------------------
const page = (file) => (req, res) => res.sendFile(path.join(__dirname, 'views', file));

app.get('/', page('index.html'));
app.get('/login.html', page('login.html'));
app.get('/register.html', page('register.html'));
app.get('/dashboard.html', page('dashboard.html'));
app.get('/profile.html', page('profile.html'));

// Anything else that isn't a known page or API route → 404 page
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'views', '404.html'));
});

// --- Central error handler (must be last) ---------------------------
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`DecodeLabs auth server running on http://localhost:${PORT}`);
});

module.exports = app;
