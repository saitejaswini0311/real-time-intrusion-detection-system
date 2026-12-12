require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { initSocket } = require('./services/socketService');
const { startSimulation } = require('./services/simulatorService');

const authRoutes = require('./routes/authRoutes');
const logRoutes = require('./routes/logRoutes');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Init Socket.io
initSocket(server);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/logs', logRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ids_dashboard')
.then(() => {
  console.log('MongoDB Connected');
  
  // Start simulation once DB is connected
  startSimulation();
  
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})
.catch(err => console.log('MongoDB connection error:', err));
