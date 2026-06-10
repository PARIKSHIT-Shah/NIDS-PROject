# NIDS — Network Intrusion Detection System
### Full-Stack MERN Application

A beautiful, real-time Network Intrusion Detection System dashboard built with MongoDB, Express, React, and Node.js.

---

## ✨ Features

- **Real-time threat monitoring** via WebSockets (Socket.io)
- **Live traffic analysis** with automatic threat classification
- **4 pages**: Dashboard, Alerts, Traffic Monitor, Analytics
- **Simulated attack detection**: Port Scan, DDoS, SQL Injection, Brute Force, Malware, XSS, MITM, Ransomware, Phishing, Zero-Day
- **Alert management**: Filter, investigate, resolve, delete alerts
- **Rich charts**: Area, Bar, Pie, Radar, Line charts via Recharts
- **Dark cybersecurity UI** with cyan/red accent palette

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (optional — app runs in demo mode without it)

### 1. Start the Backend

```bash
cd server
npm install
npm start
```
Server runs on **http://localhost:5000**

### 2. Start the Frontend

```bash
cd client
npm install
npm start
```
Frontend runs on **http://localhost:3000**

### 3. Open in browser
Visit **http://localhost:3000**

---

## 🗂 Project Structure

```
nids/
├── server/
│   ├── index.js                    # Express + Socket.io server
│   ├── models/
│   │   ├── Alert.js                # Mongoose Alert model
│   │   └── Traffic.js              # Mongoose Traffic model
│   ├── routes/
│   │   ├── alerts.js               # Alert CRUD API
│   │   ├── traffic.js              # Traffic API
│   │   └── stats.js                # Stats API
│   └── middleware/
│       └── trafficSimulator.js     # Real-time demo data generator
└── client/
    ├── public/index.html
    └── src/
        ├── App.js
        ├── index.js / index.css
        ├── context/
        │   └── SocketContext.js    # Real-time data context
        ├── components/
        │   ├── Layout.js/.css      # Sidebar + topbar
        └── pages/
            ├── Dashboard.js/.css   # Main overview
            ├── Alerts.js/.css      # Alert management
            ├── Traffic.js/.css     # Traffic monitor
            └── Analytics.js/.css  # Charts & analytics
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/alerts` | Get all alerts |
| GET | `/api/alerts/:id` | Get single alert |
| PATCH | `/api/alerts/:id` | Update alert status |
| DELETE | `/api/alerts/:id` | Delete alert |
| GET | `/api/traffic` | Get traffic logs |
| GET | `/api/traffic/suspicious` | Get suspicious traffic |
| GET | `/api/stats` | Get system statistics |

## 🔌 WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `alert` | Server→Client | New alert detected |
| `traffic` | Server→Client | New traffic packet |
| `stats` | Server→Client | Updated system stats |
| `alertUpdated` | Server→Client | Alert status changed |

---

## ⚙️ Environment Variables

Create `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/nids
```

---

## 🛡 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Charts | Recharts |
| Real-time | Socket.io |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| HTTP Client | Axios |
| Fonts | Inter, JetBrains Mono, Rajdhani |
