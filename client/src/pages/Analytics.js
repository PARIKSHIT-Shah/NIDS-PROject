import React, { useMemo } from 'react';
import { useSocket } from '../context/SocketContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, PieChart, Pie, Cell, Legend, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import './Analytics.css';

const COLORS = { critical:'#ff3b5c', high:'#ff7c3b', medium:'#ffd234', low:'#00d4ff', info:'#94a3b8' };
const PROTOCOL_COLORS = ['#00d4ff','#a855f7','#00e87a','#ff7c3b','#ffd234','#ff3b5c','#63b3ed','#fc8181'];

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:6, padding:'8px 12px', fontSize:12 }}>
      <p style={{ color:'var(--text-muted)', marginBottom:4 }}>{label}</p>
      {payload.map((p,i) => <p key={i} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

export default function Analytics() {
  const { alerts, traffic, stats } = useSocket();

  const severityData = useMemo(() => {
    const c = { critical:0, high:0, medium:0, low:0, info:0 };
    alerts.forEach(a => { if(c[a.type]!==undefined) c[a.type]++; });
    return Object.entries(c).map(([name,value]) => ({ name, value, fill: COLORS[name] }));
  }, [alerts]);

  const categoryData = useMemo(() => {
    const m = {};
    alerts.forEach(a => { m[a.category] = (m[a.category]||0)+1; });
    return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([name,value])=>({ name, value }));
  }, [alerts]);

  const protocolData = useMemo(() => {
    const m = {};
    traffic.forEach(t => { m[t.protocol] = (m[t.protocol]||0)+1; });
    return Object.entries(m).map(([name,value],i) => ({ name, value, fill: PROTOCOL_COLORS[i%PROTOCOL_COLORS.length] }));
  }, [traffic]);

  const hourlyData = useMemo(() => {
    return Array.from({ length: 24 }, (_, h) => {
      const count = alerts.filter(a => new Date(a.timestamp).getHours() === h).length;
      const blocked = traffic.filter(t => t.status === 'blocked' && new Date(t.timestamp).getHours() === h).length;
      return { hour: `${h}:00`, threats: count, blocked };
    });
  }, [alerts, traffic]);

  const radarData = useMemo(() => [
    { subject:'Port Scan',    A: alerts.filter(a=>a.category==='Port Scan').length },
    { subject:'DDoS',         A: alerts.filter(a=>a.category==='DDoS').length },
    { subject:'Brute Force',  A: alerts.filter(a=>a.category==='Brute Force').length },
    { subject:'SQL Inject',   A: alerts.filter(a=>a.category==='SQL Injection').length },
    { subject:'Malware',      A: alerts.filter(a=>a.category==='Malware').length },
    { subject:'Ransomware',   A: alerts.filter(a=>a.category==='Ransomware').length },
  ], [alerts]);

  const statusData = useMemo(() => {
    const m = { active:0, investigating:0, resolved:0, false_positive:0 };
    alerts.forEach(a => { if(m[a.status]!==undefined) m[a.status]++; });
    return Object.entries(m).map(([name,value])=>({ name, value }));
  }, [alerts]);

  return (
    <div className="analytics-page">
      <div className="analytics-grid">

        {/* Hourly Threat Timeline */}
        <div className="ana-card full">
          <div className="card-header"><h3>24-Hour Threat Timeline</h3></div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={hourlyData} margin={{ top:5,right:10,bottom:0,left:-10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="hour" tick={{ fill:'var(--text-muted)', fontSize:10 }} interval={3} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:10 }} />
              <Tooltip content={<TT />} />
              <Bar dataKey="threats" fill="var(--red)" opacity={0.8} name="Threats" radius={[2,2,0,0]} />
              <Bar dataKey="blocked" fill="var(--orange)" opacity={0.8} name="Blocked" radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Severity Distribution */}
        <div className="ana-card">
          <div className="card-header"><h3>Severity Breakdown</h3></div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={severityData} layout="vertical" margin={{ left:10,right:10 }}>
              <XAxis type="number" tick={{ fill:'var(--text-muted)', fontSize:10 }} />
              <YAxis dataKey="name" type="category" tick={{ fill:'var(--text-secondary)', fontSize:12, textTransform:'capitalize' }} width={70} />
              <Tooltip content={<TT />} />
              <Bar dataKey="value" radius={[0,4,4,0]} name="Count">
                {severityData.map((e,i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Protocol Distribution */}
        <div className="ana-card">
          <div className="card-header"><h3>Protocol Distribution</h3></div>
          <div style={{ display:'flex', alignItems:'center', height:200 }}>
            <ResponsiveContainer width="55%" height="100%">
              <PieChart>
                <Pie data={protocolData} cx="50%" cy="50%" outerRadius={80} dataKey="value" paddingAngle={2}>
                  {protocolData.map((e,i) => <Cell key={i} fill={e.fill} />)}
                </Pie>
                <Tooltip content={<TT />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:6 }}>
              {protocolData.slice(0,6).map((p,i) => (
                <div key={p.name} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12 }}>
                  <span style={{ width:8,height:8,borderRadius:'50%',background:p.fill,flexShrink:0 }} />
                  <span style={{ color:'var(--text-secondary)', flex:1 }}>{p.name}</span>
                  <span style={{ color:p.fill,fontFamily:'var(--font-mono)' }}>{p.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Attack Type Radar */}
        <div className="ana-card">
          <div className="card-header"><h3>Attack Profile Radar</h3></div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill:'var(--text-muted)', fontSize:10 }} />
              <Radar name="Attacks" dataKey="A" stroke="var(--cyan)" fill="var(--cyan)" fillOpacity={0.15} strokeWidth={2} />
              <Tooltip content={<TT />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Attack Categories */}
        <div className="ana-card">
          <div className="card-header"><h3>Top Attack Categories</h3></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryData} margin={{ top:5,right:10,bottom:40,left:-10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill:'var(--text-muted)', fontSize:10, angle:-30, textAnchor:'end' }} interval={0} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:10 }} />
              <Tooltip content={<TT />} />
              <Bar dataKey="value" fill="var(--purple)" opacity={0.85} name="Count" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Alert Status */}
        <div className="ana-card">
          <div className="card-header"><h3>Alert Resolution Status</h3></div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" outerRadius={85} innerRadius={45} dataKey="value" paddingAngle={3}>
                {statusData.map((e,i) => {
                  const colors = ['#ff3b5c','#ffd234','#00e87a','#94a3b8'];
                  return <Cell key={i} fill={colors[i]} />;
                })}
              </Pie>
              <Legend formatter={(v) => <span style={{ color:'var(--text-secondary)', fontSize:12, textTransform:'capitalize' }}>{v.replace('_',' ')}</span>} />
              <Tooltip content={<TT />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}
