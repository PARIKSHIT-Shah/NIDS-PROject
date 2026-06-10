import React, { useMemo } from 'react';
import { useSocket } from '../context/SocketContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadialBarChart, RadialBar } from 'recharts';
import './Dashboard.css';

const StatCard = ({ label, value, unit, sub, color, icon }) => (
  <div className="stat-card" style={{ '--accent': color }}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-body">
      <div className="stat-value" style={{ color }}>
        {value}<span className="stat-unit">{unit}</span>
      </div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
    <div className="stat-glow" style={{ background: color }} />
  </div>
);

const COLORS = { critical: '#ff3b5c', high: '#ff7c3b', medium: '#ffd234', low: '#00d4ff', info: '#94a3b8' };

export default function Dashboard() {
  const { alerts, liveTraffic, stats, connected } = useSocket();

  const recentAlerts = useMemo(() => alerts.slice(0, 8), [alerts]);

  const severityData = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
    alerts.forEach(a => { if (counts[a.type] !== undefined) counts[a.type]++; });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);
  }, [alerts]);

  const trafficTrendData = useMemo(() => {
    const last20 = liveTraffic.slice(0, 20).reverse();
    return last20.map((t, i) => ({
      i,
      normal: t.status === 'normal' ? 1 : 0,
      threat: t.status !== 'normal' ? 1 : 0,
    })).reduce((acc, cur, idx) => {
      const prev = acc[acc.length - 1] || { normal: 0, threat: 0 };
      acc.push({ i: idx, normal: prev.normal + cur.normal, threat: prev.threat + cur.threat });
      return acc;
    }, []);
  }, [liveTraffic]);

  const categoryMap = useMemo(() => {
    const map = {};
    alerts.forEach(a => { map[a.category] = (map[a.category] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [alerts]);

  return (
    <div className="dashboard">
      {/* STAT CARDS */}
      <div className="stats-grid">
        <StatCard
          label="Total Packets Analyzed"
          value={(stats?.totalPackets || 0).toLocaleString()}
          color="var(--cyan)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
          sub="↑ monitoring active"
        />
        <StatCard
          label="Threats Blocked"
          value={(stats?.blockedThreats || 0).toLocaleString()}
          color="var(--red)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>}
          sub="auto-blocked"
        />
        <StatCard
          label="Active Alerts"
          value={alerts.filter(a => a.status === 'active').length}
          color="var(--orange)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="1.5"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>}
          sub="require attention"
        />
        <StatCard
          label="Network Bandwidth"
          value={stats?.bandwidth || '0.0'}
          unit=" Gbps"
          color="var(--green)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/><path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" stroke="currentColor" strokeWidth="1.5"/></svg>}
          sub="current throughput"
        />
        <StatCard
          label="System Uptime"
          value={stats?.uptime || '99.9'}
          unit="%"
          color="var(--purple)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/><polyline points="12 6 12 12 16 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>}
          sub="30-day average"
        />
        <StatCard
          label="Threats Today"
          value={stats?.threatsToday || 0}
          color="var(--yellow)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="1.5"/></svg>}
          sub="last 24 hours"
        />
      </div>

      {/* CHARTS ROW */}
      <div className="charts-row">
        {/* Live traffic feed */}
        <div className="chart-card wide">
          <div className="card-header">
            <h3>Live Network Traffic</h3>
            <div className="live-badge">
              <div className="pulse-dot" style={{ background: connected ? 'var(--green)' : 'var(--red)', width: 6, height: 6 }} />
              <span>LIVE</span>
            </div>
          </div>
          <div style={{ height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficTrendData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="gNormal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gThreat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff3b5c" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ff3b5c" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="i" hide />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }}
                  labelStyle={{ color: 'var(--text-muted)' }}
                />
                <Area type="monotone" dataKey="normal" stroke="#00d4ff" fill="url(#gNormal)" strokeWidth={2} name="Normal" />
                <Area type="monotone" dataKey="threat" stroke="#ff3b5c" fill="url(#gThreat)" strokeWidth={2} name="Threat" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            <span><span className="leg-dot" style={{background:'var(--cyan)'}}/> Normal Traffic</span>
            <span><span className="leg-dot" style={{background:'var(--red)'}}/> Threat Traffic</span>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="chart-card">
          <div className="card-header"><h3>Severity Distribution</h3></div>
          <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={severityData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                  {severityData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[entry.name]} opacity={0.9} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="pie-legend">
            {severityData.map(d => (
              <div key={d.name} className="pie-legend-item">
                <span className="leg-dot" style={{ background: COLORS[d.name] }} />
                <span style={{ textTransform: 'capitalize', color: 'var(--text-secondary)', fontSize: 12 }}>{d.name}</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: COLORS[d.name], fontSize: 12, marginLeft: 'auto' }}>{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM ROW */}
      <div className="bottom-row">
        {/* Recent Alerts */}
        <div className="section-card wide">
          <div className="card-header"><h3>Recent Alerts</h3><a href="/alerts" className="view-all">View All →</a></div>
          <div className="alert-list">
            {recentAlerts.length === 0 && <div className="empty-state">No alerts detected</div>}
            {recentAlerts.map(alert => (
              <div key={alert.id} className={`alert-row sev-border-${alert.type}`}>
                <div className="alert-row-left">
                  <span className={`sev-badge ${alert.type}`}>{alert.type}</span>
                  <div className="alert-row-info">
                    <span className="alert-category">{alert.category}</span>
                    <span className="alert-src">{alert.sourceIP} → {alert.destIP}</span>
                  </div>
                </div>
                <div className="alert-row-right">
                  <span className="alert-proto mono">{alert.protocol}</span>
                  <span className="alert-time">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Attack Categories */}
        <div className="section-card">
          <div className="card-header"><h3>Attack Categories</h3></div>
          <div className="category-list">
            {categoryMap.map(([cat, count], i) => {
              const max = categoryMap[0]?.[1] || 1;
              const pct = (count / max) * 100;
              const colors = ['var(--red)', 'var(--orange)', 'var(--yellow)', 'var(--cyan)', 'var(--green)', 'var(--purple)'];
              return (
                <div key={cat} className="cat-row">
                  <span className="cat-rank" style={{ color: colors[i] }}>0{i+1}</span>
                  <div className="cat-info">
                    <div className="cat-name-row">
                      <span className="cat-name">{cat}</span>
                      <span className="cat-count mono" style={{ color: colors[i] }}>{count}</span>
                    </div>
                    <div className="cat-bar-bg">
                      <div className="cat-bar" style={{ width: `${pct}%`, background: colors[i] }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
