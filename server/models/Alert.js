const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  type: { type: String, enum: ['critical', 'high', 'medium', 'low', 'info'], default: 'info' },
  category: { type: String, required: true },
  sourceIP: String,
  destIP: String,
  port: Number,
  protocol: String,
  message: String,
  details: String,
  status: { type: String, enum: ['active', 'investigating', 'resolved', 'false_positive'], default: 'active' },
  timestamp: { type: Date, default: Date.now },
  packetCount: Number,
  bytesTransferred: Number
}, { timestamps: true });

module.exports = mongoose.model('Alert', AlertSchema);
