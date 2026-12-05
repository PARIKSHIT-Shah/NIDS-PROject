import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const SocketContext = createContext(null);

// Backend URL (set in Vercel env vars). Empty = same origin (local dev with proxy)
const API_URL = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');
const SOCKET_URL = API_URL || window.location.origin.replace(':3000', ':5000');

const api = axios.create({ baseURL: API_URL });

// Always return an array, whatever the server sends back
const toArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.alerts)) return data.alerts;
  if (data && Array.isArray(data.traffic)) return data.traffic;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
};

// Always return an object (or null)
const toObject = (data) =>
  data && typeof data === 'object' && !Array.isArray(data) ? data : null;

export function SocketProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const [traffic, setTraffic] = useState([]);
  const [stats, setStats] = useState(null);
  const [liveTraffic, setLiveTraffic] = useState([]);
  const [newAlertBurst, setNewAlertBurst] = useState(null);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    // Load initial data
    api.get('/api/alerts').then(r => setAlerts(toArray(r.data))).catch(() => setAlerts([]));
    api.get('/api/traffic').then(r => setTraffic(toArray(r.data))).catch(() => setTraffic([]));
    api.get('/api/stats').then(r => setStats(toObject(r.data))).catch(() => setStats(null));

    // Connect socket
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));

    socket.on('alert', (alert) => {
      if (!alert) return;
      setAlerts(prev => [alert, ...prev].slice(0, 200));
      setNewAlertBurst(alert);
      setTimeout(() => setNewAlertBurst(null), 3000);
    });

    socket.on('traffic', (t) => {
      if (!t) return;
      setLiveTraffic(prev => [t, ...prev].slice(0, 50));
      setTraffic(prev => [t, ...prev].slice(0, 200));
    });

    socket.on('stats', (s) => setStats(prev => ({ ...(prev || {}), ...(s || {}) })));
    socket.on('alertUpdated', (updated) => {
      if (!updated) return;
      setAlerts(prev => prev.map(a => a.id === updated.id ? updated : a));
    });

    return () => socket.disconnect();
  }, []);

  const updateAlert = async (id, updates) => {
    try {
      await api.patch(`/api/alerts/${id}`, updates);
    } catch (e) { }
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const deleteAlert = async (id) => {
    try { await api.delete(`/api/alerts/${id}`); } catch (e) { }
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  return (
    <SocketContext.Provider value={{ alerts, traffic, liveTraffic, stats, connected, newAlertBurst, updateAlert, deleteAlert }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);