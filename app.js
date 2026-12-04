const express = require('express');
const cors = require('cors');
require('dotenv').config(); // Loaded once at the top
const { initializeDB, getDB } = require('./config/db');
const { getJwtSecret } = require('./config/jwt');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');
const foodRoutes = require('./routes/foodRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();

// Secure CORS configuration
const allowedOrigins = [...new Set([
  ...(process.env.FRONTEND_URL || '').split(',').map(origin => origin.trim()).filter(Boolean),
  'https://frontend-seven-theta-17.vercel.app',
  'http://localhost:3000'
])];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS policy'));
    }
  },
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));

app.get('/health', async (request, response) => {
  try {
    await getDB().get('SELECT 1');
    return response.status(200).json({ status: 'ok' });
  } catch (error) {
    return response.status(503).json({ status: 'unavailable' });
  }
});

// Routes
app.use('/', authRoutes);
app.use('/', userRoutes);
app.use('/', restaurantRoutes);
app.use('/', foodRoutes);
app.use('/', paymentRoutes);

app.use((error, request, response, next) => {
  if (response.headersSent) return next(error);
  const status = error.status || (error.message === 'Blocked by CORS policy' ? 403 : 500);
  console.error('Request error:', error.message);
  return response.status(status).json({
    error: status === 403 ? 'Origin not allowed' : status === 400 ? 'Invalid request body' : 'Internal server error'
  });
});

if (process.env.NODE_ENV === 'production') {
  try {
    getJwtSecret();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 5000;

initializeDB()
  .then(() => {
    app.listen(PORT, () => console.log(`HyderabadRush API active on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  });