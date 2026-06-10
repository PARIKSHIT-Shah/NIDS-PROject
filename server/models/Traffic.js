const mongoose = require('mongoose');

const TrafficSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  sourceIP: String,
  destIP: String,
  protocol: String,
  port: Number,
  bytes: Number,
  packets: Number,
  status: { type: String, enum: ['normal', 'suspicious', 'blocked'], default: 'normal' },
  country: String,
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Traffic', TrafficSchema);
