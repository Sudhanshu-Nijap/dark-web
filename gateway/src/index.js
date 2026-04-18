const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/shadowecho';

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Rate Limiting (Increased for Production Testing)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500
});
app.use('/api/', limiter);

// MongoDB Connection
const MONGO_OPTIONS = {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

mongoose.connect(MONGO_URI, MONGO_OPTIONS)
  .then(() => {
    const host = mongoose.connection.host;
    console.log(`✅ Connected to MongoDB Atlas [${host}]`);
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    if (err.message.includes('MongooseServerSelectionError')) {
      console.log('💡 TIP: Check your Atlas IP Whitelist (Network Access) or if your password has special characters.');
    }
  });

// Routes
const authRoutes = require('./routes/auth');
const threatRoutes = require('./routes/threats');
app.use('/api/auth', authRoutes);
app.use('/api/threats', threatRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'online', service: 'ShadowEcho Gateway' });
});

// Socket.io Connection
io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected');
  });
});

// Real-time Push Endpoint (Used by n8n or Backend)
app.post('/api/push-threat', (req, res) => {
  const threat = req.body;
  io.emit('new-threat', threat);
  res.status(200).json({ status: 'pushed' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Gateway running on port ${PORT}`);
});
