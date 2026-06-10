const express = require('express');
const router = express.Router();
const { inMemoryAlerts, inMemoryTraffic, statsData } = require('../middleware/trafficSimulator');

router.get('/', (req, res) => {
  const severityCounts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  inMemoryAlerts.forEach(a => { if (severityCounts[a.type] !== undefined) severityCounts[a.type]++; });

  const categoryCounts = {};
  inMemoryAlerts.forEach(a => { categoryCounts[a.category] = (categoryCounts[a.category] || 0) + 1; });

  const trafficByHour = Array.from({ length: 24 }, (_, i) => {
    const hour = new Date();
    hour.setHours(hour.getHours() - (23 - i), 0, 0, 0);
    const count = inMemoryTraffic.filter(t => {
      const ts = new Date(t.timestamp);
      return ts.getHours() === hour.getHours();
    }).length;
    return { hour: hour.getHours(), count };
  });

  res.json({
    ...statsData,
    severityCounts,
    categoryCounts,
    trafficByHour,
    totalAlerts: inMemoryAlerts.length,
    totalTraffic: inMemoryTraffic.length,
  });
});

module.exports = router;
