const express = require('express');
const router = express.Router();
const { inMemoryAlerts } = require('../middleware/trafficSimulator');

let Alert;
try {
  Alert = require('../models/Alert');
} catch (e) {}

// GET all alerts
router.get('/', async (req, res) => {
  try {
    if (Alert && require('mongoose').connection.readyState === 1) {
      const alerts = await Alert.find().sort({ timestamp: -1 }).limit(100);
      return res.json(alerts);
    }
  } catch (e) {}
  res.json([...inMemoryAlerts].reverse().slice(0, 100));
});

// GET single alert
router.get('/:id', async (req, res) => {
  const alert = inMemoryAlerts.find(a => a.id === req.params.id);
  if (!alert) return res.status(404).json({ message: 'Alert not found' });
  res.json(alert);
});

// UPDATE alert status
router.patch('/:id', (req, res) => {
  const idx = inMemoryAlerts.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Alert not found' });
  inMemoryAlerts[idx] = { ...inMemoryAlerts[idx], ...req.body };
  req.io.emit('alertUpdated', inMemoryAlerts[idx]);
  res.json(inMemoryAlerts[idx]);
});

// DELETE alert
router.delete('/:id', (req, res) => {
  const idx = inMemoryAlerts.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Alert not found' });
  inMemoryAlerts.splice(idx, 1);
  res.json({ message: 'Alert deleted' });
});

module.exports = router;
