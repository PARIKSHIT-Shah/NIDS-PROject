import React, { useState, useMemo } from 'react';
import { useSocket } from '../context/SocketContext';
import './Traffic.css';

export default function Traffic() {
  const { traffic, liveTraffic } = useSocket();
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return traffic.slice(0, 150);
    return traffic.filter(t => t.status === statusFilter).slice(0, 150);
  }, [traffic, statusFilter]);

  const counts = useMemo(() => ({
    all: traffic.length,
    normal: traffic.filter(t => t.status === 'normal').length,
    suspicious: traffic.filter(t => t.status === 'suspicious').length,
    blocked: traffic.filter(t => t.status === 'blocked').length,
  }), [traffic]);

  return (
    <div className="traffic-page">
      {/* Summary Cards */}
      <div className="traffic-summary">
        {[
          { key: 'all',        label: 'Total Packets', color: 'var(--cyan)' },
          { key: 'normal',     label: 'Normal',        color: 'var(--green)' },
          { key: 'suspicious', label: 'Suspicious',    color: 'var(--yellow)' },
          { key: 'blocked',    label: 'Blocked',       color: 'var(--red)' },
        ].map(s => (
          <button key={s.key} className={`traffic-card ${statusFilter === s.key ? 'active' : ''}`} onClick={() => setStatusFilter(s.key)} style={{'--c': s.color}}>
            <div className="tc-val" style={{ color: s.color }}>{counts[s.key]}</div>
            <div className="tc-label">{s.label}</div>
          </button>
        ))}
      </div>

      {/* Live Feed */}
      <div className="live-feed-card">
        <div className="lf-header">
          <h3>Live Packet Feed</h3>
          <div className="live-badge-sm">
            <div className="pulse-dot" style={{ background: 'var(--green)', width: 6, height: 6 }} />
            LIVE
          </div>
        </div>
        <div className="lf-scroll">
          {liveTraffic.slice(0, 8).map(t => (
            <div key={t.id} className="lf-row animate-in">
              <span className={`traffic-badge ${t.status}`}>{t.status}</span>
              <span className="mono sm">{t.sourceIP}</span>
              <span style={{ color: 'var(--text-muted)' }}>→</span>
              <span className="mono sm">{t.destIP}</span>
              <span className="mono sm" style={{ color: 'var(--cyan)' }}>{t.protocol}:{t.port}</span>
              <span className="mono sm" style={{ color: 'var(--text-muted)', marginLeft: 'auto' }}>{t.bytes.toLocaleString()}B</span>
            </div>
          ))}
        </div>
      </div>

      {/* Traffic Table */}
      <div className="traffic-table-wrap">
        <div className="tt-header">
          <span>Status</span><span>Source IP</span><span>Dest IP</span>
          <span>Protocol</span><span>Port</span><span>Bytes</span>
          <span>Packets</span><span>Country</span><span>Time</span>
        </div>
        <div className="tt-body">
          {filtered.map(t => (
            <div key={t.id} className="tt-row">
              <span><span className={`traffic-badge ${t.status}`}>{t.status}</span></span>
              <span className="mono sm">{t.sourceIP}</span>
              <span className="mono sm">{t.destIP}</span>
              <span className="mono sm cyan">{t.protocol}</span>
              <span className="mono sm">{t.port}</span>
              <span className="mono sm">{t.bytes?.toLocaleString()}</span>
              <span className="mono sm">{t.packets}</span>
              <span className="sm muted">{t.country}</span>
              <span className="mono sm muted">{new Date(t.timestamp).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
