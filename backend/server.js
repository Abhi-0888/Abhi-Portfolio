// Load environment variables FIRST
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./db');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Behind a reverse proxy (e.g. Render) so rate limiting sees the real client IP
app.set('trust proxy', 1);

// Secure HTTP headers
app.use(helmet());

// CORS — only the configured site origin(s) may call the API.
// ALLOWED_ORIGIN is a comma-separated list. When unset (local development)
// every origin is allowed so the dev servers keep working.
const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
}));

// Reject oversized request bodies
app.use(express.json({ limit: '10kb' }));

// Basic abuse protection per IP
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down and try again shortly.' },
});
app.use('/api', apiLimiter);

// Routes
app.use('/api', chatRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Central error handler — never leak internal details to the client
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Server error' });
});

// Connect to MongoDB and then start server
connectDB().then((connected) => {
  if (!connected) {
    console.warn('Starting server without stable DB connection...');
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
