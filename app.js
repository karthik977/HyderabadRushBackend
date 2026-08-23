const express = require('express');
const cors = require('cors');
const { initializeDB } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');
const foodRoutes = require('./routes/foodRoutes');

const app = express();
app.use(express.json());
app.use(cors());

// Mounting all routers at root level keeps your original API endpoint URLs untouched
app.use('/', authRoutes);
app.use('/', userRoutes);
app.use('/', restaurantRoutes);
app.use('/', foodRoutes);

const PORT = 5000;

initializeDB().then(() => {
  app.listen(PORT, () => console.log(`Server is Started And Running At Port ${PORT}`));
});