const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
require('dotenv').config();

const alertRoutes = require('./routes/alerts');
const trafficRoutes = require('./routes/traffic');
const statsRoutes = require('./routes/stats');
const { startTrafficSimulator } = require('./middleware/trafficSimulator');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// Pass io to routes
app.use((req, res, next) => { req.io = io; next(); });

app.use('/api/alerts', alertRoutes);
app.use('/api/traffic', trafficRoutes);
app.use('/api/stats', statsRoutes);

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nids';
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    startTrafficSimulator(io);
  })
  .catch(err => {
    console.log('MongoDB not available, running in demo mode');
    startTrafficSimulator(io);
  });

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

// ✅ FIXED: server.listen is now outside MongoDB callback
// so the server always starts even if MongoDB fails
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`NIDS Server running on port ${PORT}`));

module.exports = { io };