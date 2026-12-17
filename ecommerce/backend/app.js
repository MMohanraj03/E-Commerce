// Load environment variables from .env
require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookies = require('cookie-parser');
const rateLimit = require('express-rate-limit');

// Route modules
const shopRoutes = require('./shop');
const { router: authRoutes } = require('./auth');
const advancedRoutes = require('./modules/advanced');

const app = express();
app.set('trust proxy', 1);

// 1. Security headers & CORS (allows frontend to send cookies)
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

// 2. Razorpay webhook needs raw body for signature verification
app.post('/api/webhooks/razorpay', express.raw({ type: 'application/json' }), shopRoutes.webhook);

// 3. Parse JSON request bodies & cookies
app.use(express.json({ limit: '100kb' }));
app.use(cookies());

// 4. Rate limiting to prevent abuse
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));

// 5. Simple CSRF protection for state-changing requests
app.use((req, res, next) => {
  const isSafeMethod = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  const hasCustomHeader = req.get('x-requested-with') === 'XMLHttpRequest';
  if (isSafeMethod || hasCustomHeader) return next();
  return res.status(403).json({ error: 'Blocked' });
});

// 6. Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api', shopRoutes);
app.use('/api', advancedRoutes);

// 7. Health check endpoint
app.get('/health', (_, res) => res.send('ok'));

// 8. Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

// 9. Start the server
const { connectToMongoDB } = require('./mongo');
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
  connectToMongoDB();
});
