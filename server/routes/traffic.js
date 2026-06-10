const express = require('express');
const router = express.Router();
const { inMemoryTraffic } = require('../middleware/trafficSimulator');

router.get('/', (req, res) => {
  res.json([...inMemoryTraffic].reverse().slice(0, 200));
});

router.get('/suspicious', (req, res) => {
  const suspicious = inMemoryTraffic.filter(t => t.status !== 'normal').reverse().slice(0, 50);
  res.json(suspicious);
});

module.exports = router;
