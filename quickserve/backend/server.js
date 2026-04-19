require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const apiRoutes = require('./routes/api');

const app = express();
const server = http.createServer(app);

// 🔥 Socket setup
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// 🔥 Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000'
}));
app.use(express.json());

// attach socket to request
app.use((req, res, next) => {
  req.io = io;
  next();
});

// 🔥 ALL API ROUTES START WITH /api
app.use('/api', apiRoutes);

// test route
app.get('/', (req, res) => {
  res.json({ message: 'Spice Route API running 🍛' });
});

// socket events
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('joinKitchen', () => socket.join('kitchen'));

  socket.on('joinCustomer', (tableId) => {
    socket.join(`table-${tableId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// server start
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});