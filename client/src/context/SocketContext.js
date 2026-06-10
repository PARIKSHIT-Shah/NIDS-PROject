import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const SocketContext = createContext(null);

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
    axios.get('/api/alerts').then(r => setAlerts(r.data)).catch(() => {});
    axios.get('/api/traffic').then(r => setTraffic(r.data)).catch(() => {});
    axios.get('/api/stats').then(r => setStats(r.data)).catch(() => {});

    // Connect socket
    const socket = io(window.location.origin.replace(':3000', ':5000'), { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('alert', (alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 200));
      setNewAlertBurst(alert);
      setTimeout(() => setNewAlertBurst(null), 3000);
    });

    socket.on('traffic', (t) => {
      setLiveTraffic(prev => [t, ...prev].slice(0, 50));
      setTraffic(prev => [t, ...prev].slice(0, 200));
    });

    socket.on('stats', (s) => setStats(prev => ({ ...prev, ...s })));
    socket.on('alertUpdated', (updated) => {
      setAlerts(prev => prev.map(a => a.id === updated.id ? updated : a));
    });

    return () => socket.disconnect();
  }, []);

  const updateAlert = async (id, updates) => {
    try {
      await axios.patch(`/api/alerts/${id}`, updates);
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
    } catch (e) {
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
    }
  };

  const deleteAlert = async (id) => {
    try { await axios.delete(`/api/alerts/${id}`); } catch (e) {}
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  return (
    <SocketContext.Provider value={{ alerts, traffic, liveTraffic, stats, connected, newAlertBurst, updateAlert, deleteAlert }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
