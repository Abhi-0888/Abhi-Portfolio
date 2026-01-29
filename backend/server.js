// Load environment variables FIRST
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', chatRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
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

