const { v4: uuidv4 } = require('uuid');

// In-memory store for demo mode
const inMemoryAlerts = [];
const inMemoryTraffic = [];
let statsData = {
  totalPackets: 847293,
  blockedThreats: 1247,
  activeAlerts: 23,
  bandwidth: 2.4,
  threatsToday: 47,
  uptime: 99.97
};

const categories = ['Port Scan', 'DDoS', 'SQL Injection', 'Brute Force', 'Malware', 'XSS', 'MITM', 'Ransomware', 'Phishing', 'Zero-Day'];
const protocols = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS', 'FTP', 'SSH', 'DNS'];
const countries = ['Russia', 'China', 'North Korea', 'Iran', 'USA', 'Germany', 'Brazil', 'India', 'Ukraine', 'Romania'];
const severities = ['critical', 'high', 'medium', 'low', 'info'];
const severityWeights = [0.05, 0.15, 0.30, 0.30, 0.20];

function randomIP() {
  return `${Math.floor(Math.random()*255)+1}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
}

function weightedSeverity() {
  const r = Math.random();
  let sum = 0;
  for (let i = 0; i < severityWeights.length; i++) {
    sum += severityWeights[i];
    if (r <= sum) return severities[i];
  }
  return 'info';
}

function generateAlert() {
  const category = categories[Math.floor(Math.random() * categories.length)];
  const severity = weightedSeverity();
  const messages = {
    'Port Scan': 'Systematic port scanning detected across multiple ports',
    'DDoS': 'Distributed denial-of-service attack pattern identified',
    'SQL Injection': 'SQL injection attempt detected in HTTP request payload',
    'Brute Force': 'Multiple failed authentication attempts from single source',
    'Malware': 'Known malware signature detected in network traffic',
    'XSS': 'Cross-site scripting payload detected in web traffic',
    'MITM': 'Man-in-the-middle attack indicators detected',
    'Ransomware': 'Ransomware C2 communication pattern identified',
    'Phishing': 'Phishing domain communication detected',
    'Zero-Day': 'Unknown exploit pattern detected - zero-day suspected'
  };
  return {
    id: uuidv4(),
    type: severity,
    category,
    sourceIP: randomIP(),
    destIP: `192.168.${Math.floor(Math.random()*10)}.${Math.floor(Math.random()*254)+1}`,
    port: [80, 443, 22, 21, 3306, 8080, 8443, 3389, 53, 25][Math.floor(Math.random()*10)],
    protocol: protocols[Math.floor(Math.random() * protocols.length)],
    message: messages[category],
    details: `Attack vector analyzed. ${Math.floor(Math.random()*1000)} packets intercepted.`,
    status: 'active',
    timestamp: new Date(),
    packetCount: Math.floor(Math.random() * 10000) + 100,
    bytesTransferred: Math.floor(Math.random() * 1000000) + 1000
  };
}

function generateTraffic() {
  const ismalicious = Math.random() < 0.15;
  return {
    id: uuidv4(),
    sourceIP: randomIP(),
    destIP: `192.168.${Math.floor(Math.random()*10)}.${Math.floor(Math.random()*254)+1}`,
    protocol: protocols[Math.floor(Math.random() * protocols.length)],
    port: [80, 443, 22, 3306, 8080][Math.floor(Math.random()*5)],
    bytes: Math.floor(Math.random() * 50000) + 100,
    packets: Math.floor(Math.random() * 500) + 1,
    status: ismalicious ? (Math.random() < 0.5 ? 'suspicious' : 'blocked') : 'normal',
    country: countries[Math.floor(Math.random() * countries.length)],
    timestamp: new Date()
  };
}

// Seed initial data
for (let i = 0; i < 50; i++) {
  const alert = generateAlert();
  alert.timestamp = new Date(Date.now() - Math.random() * 86400000);
  inMemoryAlerts.push(alert);
}
for (let i = 0; i < 100; i++) {
  const t = generateTraffic();
  t.timestamp = new Date(Date.now() - Math.random() * 3600000);
  inMemoryTraffic.push(t);
}

function startTrafficSimulator(io) {
  // Emit real-time traffic every 1.5s
  setInterval(() => {
    const traffic = generateTraffic();
    inMemoryTraffic.push(traffic);
    if (inMemoryTraffic.length > 500) inMemoryTraffic.shift();
    statsData.totalPackets += Math.floor(Math.random() * 100) + 50;
    statsData.bandwidth = +(Math.random() * 5 + 0.5).toFixed(2);
    io.emit('traffic', traffic);
    io.emit('stats', { ...statsData });
  }, 1500);

  // Emit alerts occasionally
  setInterval(() => {
    if (Math.random() < 0.4) {
      const alert = generateAlert();
      inMemoryAlerts.push(alert);
      if (inMemoryAlerts.length > 200) inMemoryAlerts.shift();
      if (alert.type === 'critical' || alert.type === 'high') {
        statsData.blockedThreats++;
        statsData.activeAlerts++;
        statsData.threatsToday++;
      }
      io.emit('alert', alert);
    }
  }, 3000);
}

module.exports = { startTrafficSimulator, inMemoryAlerts, inMemoryTraffic, statsData };
