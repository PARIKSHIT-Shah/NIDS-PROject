import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import './Layout.css';

const ShieldIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const DashboardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
    <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
    <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
    <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
);

const AlertIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    <line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const TrafficIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const AnalyticsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <line x1="18" y1="20" x2="18" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="12" y1="20" x2="12" y2="4"  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="6"  y1="20" x2="6"  y2="14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

export default function Layout({ children }) {
  const { connected, alerts, newAlertBurst } = useSocket();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const activeAlertCount = alerts.filter(a => a.status === 'active' && (a.type === 'critical' || a.type === 'high')).length;
  const now = new Date();

  const navItems = [
    { to: '/',          label: 'Dashboard', icon: <DashboardIcon /> },
    { to: '/alerts',    label: 'Alerts',    icon: <AlertIcon />, badge: activeAlertCount },
    { to: '/traffic',   label: 'Traffic',   icon: <TrafficIcon /> },
    { to: '/analytics', label: 'Analytics', icon: <AnalyticsIcon /> },
  ];

  return (
    <div className={`layout ${collapsed ? 'collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon"><ShieldIcon /></div>
            {!collapsed && <div className="logo-text"><span className="logo-main">NIDS</span><span className="logo-sub">NetGuard Pro</span></div>}
          </div>
          <button className="collapse-btn" onClick={() => setCollapsed(p => !p)} title="Toggle sidebar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d={collapsed ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {!collapsed && (
          <div className="sidebar-status">
            <div className="status-line">
              <div className={`pulse-dot ${connected ? 'bg-green' : 'bg-red'}`} style={{ background: connected ? 'var(--green)' : 'var(--red)' }} />
              <span style={{ color: connected ? 'var(--green)' : 'var(--red)', fontSize: 11, fontFamily: 'var(--font-mono)' }}>
                {connected ? 'LIVE MONITORING' : 'OFFLINE'}
              </span>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end={item.to === '/'}>
              <span className="nav-icon">{item.icon}</span>
              {!collapsed && <span className="nav-label">{item.label}</span>}
              {!collapsed && item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
              {collapsed && item.badge > 0 && <span className="nav-badge-dot" />}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div className="sidebar-footer">
            <div className="footer-time">{now.toLocaleTimeString()}</div>
            <div className="footer-date">{now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
          </div>
        )}
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <div className="page-title">
              {navItems.find(n => n.to === location.pathname)?.label || 'NIDS'}
            </div>
            {newAlertBurst && (
              <div className={`alert-flash sev-${newAlertBurst.type}`}>
                ⚠ New {newAlertBurst.type.toUpperCase()} alert: {newAlertBurst.category}
              </div>
            )}
          </div>
          <div className="topbar-right">
            <div className="topbar-stat">
              <span className="topbar-stat-label">Threats Today</span>
              <span className="topbar-stat-val" style={{ color: 'var(--red)' }}>{alerts.filter(a => a.type === 'critical').length}</span>
            </div>
            <div className="topbar-divider" />
            <div className="system-ok">
              <div className="pulse-dot" style={{ background: 'var(--green)', width: 6, height: 6 }} />
              <span style={{ fontSize: 11, color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>SYSTEM NOMINAL</span>
            </div>
          </div>
        </header>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
