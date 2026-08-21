import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connect from './config/db.js';
import auth from './routes/authRoutes.js';
import events from './routes/eventRoutes.js';
import registrations from './routes/registrationRoutes.js';
import admin from './routes/adminRoutes.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => res.json({ success: true, message: 'Server running' }));

// Routes
app.use('/api/auth',          auth);
app.use('/api/events',        events);
app.use('/api/registrations', registrations);
app.use('/api/admin',         admin);

// 404 for unmatched API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message || err);

  // MongoDB CastError (invalid ObjectId) → treat as 404
  if (err.name === 'CastError') {
    return res.status(404).json({ success: false, message: 'Resource not found (invalid ID)' });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message).join(', ');
    return res.status(400).json({ success: false, message: messages });
  }

  // Duplicate key (e.g. duplicate registration or email)
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate registration or email already exists' });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }

  res.status(500).json({ success: false, message: 'Internal server error' });
});

// Boot
connect()
  .then(() => app.listen(process.env.PORT || 5000, () =>
    console.log(`✅ Server running on port ${process.env.PORT || 5000}`)))
  .catch(e => {
    console.error('❌ Database connection failed:', e.message);
    process.exit(1);
  });
