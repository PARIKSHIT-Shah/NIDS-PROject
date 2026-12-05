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

// Allowed frontends: local dev, your Vercel site, and any Vercel preview URLs of it
const allowedOrigins = [
  'http://localhost:3000',
  'https://nids-pr-oject.vercel.app',
  'https://nids-project.vercel.app',
  /^https:\/\/nids-pr-oject.*\.vercel\.app$/,
  /^https:\/\/nids-project.*\.vercel\.app$/,
];
if (process.env.FRONTEND_URL) allowedOrigins.push(process.env.FRONTEND_URL);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
  },
});

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
}));

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'NIDS Server is running', version: '1.0.0' });
});

app.use((req, res, next) => { req.io = io; next(); });

app.use('/api/alerts', alertRoutes);
app.use('/api/traffic', trafficRoutes);
app.use('/api/stats', statsRoutes);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nids';
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    startTrafficSimulator(io);
  })
  .catch(() => {
    console.log('MongoDB not available, running in demo mode');
    startTrafficSimulator(io);
  });

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => console.log(`NIDS Server running on port ${PORT}`));

module.exports = { io };