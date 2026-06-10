import React, { useState, useMemo } from 'react';
import { useSocket } from '../context/SocketContext';
import './Alerts.css';

export default function Alerts() {
  const { alerts, updateAlert, deleteAlert } = useSocket();
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    return alerts.filter(a => {
      if (filter !== 'all' && a.type !== filter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (search && !`${a.category} ${a.sourceIP} ${a.message} ${a.protocol}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [alerts, filter, statusFilter, search]);

  const handleStatus = (id, status) => {
    updateAlert(id, { status });
    if (selected?.id === id) setSelected(prev => ({ ...prev, status }));
  };

  return (
    <div className="alerts-page">
      {/* Filters */}
      <div className="alerts-toolbar">
        <div className="filter-group">
          {['all','critical','high','medium','low','info'].map(f => (
            <button key={f} className={`filter-btn ${filter === f ? 'active' : ''} ${f !== 'all' ? `filter-${f}` : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? `All (${alerts.length})` : f}
            </button>
          ))}
        </div>
        <div className="filter-group">
          {['all','active','investigating','resolved','false_positive'].map(s => (
            <button key={s} className={`filter-btn sm ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>
        <input
          className="search-input"
          placeholder="Search alerts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="alerts-layout">
        {/* Alert Table */}
        <div className="alerts-table-wrap">
          <div className="table-header">
            <span>Severity</span>
            <span>Category</span>
            <span>Source IP</span>
            <span>Dest IP</span>
            <span>Protocol</span>
            <span>Status</span>
            <span>Time</span>
            <span>Actions</span>
          </div>
          <div className="table-body">
            {filtered.length === 0 && <div className="empty-state">No alerts match your filters</div>}
            {filtered.map(alert => (
              <div
                key={alert.id}
                className={`table-row ${selected?.id === alert.id ? 'selected' : ''}`}
                onClick={() => setSelected(alert)}
              >
                <span><span className={`sev-badge ${alert.type}`}>{alert.type}</span></span>
                <span className="fw-med">{alert.category}</span>
                <span className="mono sm-text">{alert.sourceIP}</span>
                <span className="mono sm-text">{alert.destIP}</span>
                <span className="mono sm-text" style={{ color: 'var(--cyan)' }}>{alert.protocol}</span>
                <span><span className={`status-badge ${alert.status}`}>{alert.status.replace('_',' ')}</span></span>
                <span className="mono sm-text muted">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                <span className="row-actions" onClick={e => e.stopPropagation()}>
                  {alert.status !== 'resolved' && (
                    <button className="act-btn green" onClick={() => handleStatus(alert.id, 'resolved')} title="Mark resolved">✓</button>
                  )}
                  {alert.status === 'active' && (
                    <button className="act-btn yellow" onClick={() => handleStatus(alert.id, 'investigating')} title="Investigate">🔍</button>
                  )}
                  <button className="act-btn red" onClick={() => deleteAlert(alert.id)} title="Delete">✕</button>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="alert-detail-panel">
            <div className="detail-header">
              <h3>Alert Detail</h3>
              <button className="close-btn" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="detail-body">
              <div className="detail-severity">
                <span className={`sev-badge ${selected.type}`}>{selected.type}</span>
                <span className={`status-badge ${selected.status}`}>{selected.status.replace('_',' ')}</span>
              </div>
              <h2 className="detail-title">{selected.category}</h2>
              <p className="detail-msg">{selected.message}</p>
              <div className="detail-grid">
                <div className="detail-item"><span className="detail-key">Source IP</span><span className="detail-val mono">{selected.sourceIP}</span></div>
                <div className="detail-item"><span className="detail-key">Dest IP</span><span className="detail-val mono">{selected.destIP}</span></div>
                <div className="detail-item"><span className="detail-key">Protocol</span><span className="detail-val mono" style={{ color: 'var(--cyan)' }}>{selected.protocol}</span></div>
                <div className="detail-item"><span className="detail-key">Port</span><span className="detail-val mono">{selected.port}</span></div>
                <div className="detail-item"><span className="detail-key">Packets</span><span className="detail-val mono">{selected.packetCount?.toLocaleString()}</span></div>
                <div className="detail-item"><span className="detail-key">Bytes</span><span className="detail-val mono">{selected.bytesTransferred?.toLocaleString()}</span></div>
                <div className="detail-item full"><span className="detail-key">Timestamp</span><span className="detail-val mono">{new Date(selected.timestamp).toLocaleString()}</span></div>
                <div className="detail-item full"><span className="detail-key">Details</span><span className="detail-val">{selected.details}</span></div>
              </div>
              <div className="detail-actions">
                <button className="dact-btn green" onClick={() => handleStatus(selected.id, 'resolved')}>Mark Resolved</button>
                <button className="dact-btn yellow" onClick={() => handleStatus(selected.id, 'investigating')}>Investigate</button>
                <button className="dact-btn gray" onClick={() => handleStatus(selected.id, 'false_positive')}>False Positive</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
