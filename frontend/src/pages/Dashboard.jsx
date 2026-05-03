import { useEffect, useState } from 'react';
import api from '../api/axios';
import useAuth from '../store/useAuth';

const StatCard = ({ icon, label, value, sub, color, bg }) => (
  <div style={{ background: 'white', borderRadius: 16, padding: '24px 28px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #e8f5ec', borderLeft: `5px solid ${color}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 38, fontWeight: 900, color: '#111', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 13, color: color, fontWeight: 700, marginTop: 6 }}>{sub}</div>}
    </div>
    <div style={{ width: 60, height: 60, borderRadius: 16, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{icon}</div>
  </div>
);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      try {
        const [s, u] = await Promise.all([api.get('/logs/summary'), api.get('/billing/usage')]);
        if (s.data.success) setSummary(s.data.summary);
        if (u.data.success) setUsage(u.data.usage);
      } catch (e) { /* backend not running yet */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const planLimits = { free: 1000, basic: 10000, pro: 100000, enterprise: Infinity };
  const limit = planLimits[user?.plan] || 1000;
  const calls = usage?.apiCallCount || 0;
  const pct = Math.min((calls / limit) * 100, 100);

  return (
    <div style={{ padding: 32, fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f8fdfb', minHeight: '100%' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#111', margin: '0 0 6px' }}>Dashboard</h1>
        <p style={{ color: '#6b7280', fontSize: 15, margin: 0, fontWeight: 500 }}>Monitor your API usage and performance metrics</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 32 }}>
        <StatCard icon="📡" label="Total Requests" value={loading ? '—' : (summary?.totalRequests || 0).toLocaleString()} color="#2f8d46" bg="#f0faf4" />
        <StatCard icon="⚠️" label="Error Rate" value={loading ? '—' : `${summary?.errorRate || '0.00'}%`} sub={`${summary?.errorCount || 0} errors`} color="#f59e0b" bg="#fffbeb" />
        <StatCard icon="⚡" label="Avg Latency" value={loading ? '—' : `${summary?.avgLatency || 0}ms`} color="#3b82f6" bg="#eff6ff" />
        <StatCard icon="💳" label="Current Plan" value={user?.plan?.toUpperCase() || 'FREE'} sub="Click Billing to upgrade" color="#8b5cf6" bg="#f5f3ff" />
      </div>

      {/* Usage bar */}
      <div style={{ background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #e8f5ec', marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: '#111', margin: 0 }}>Monthly Usage</h2>
            <p style={{ color: '#6b7280', fontSize: 14, margin: '4px 0 0', fontWeight: 500 }}>Requests used this billing cycle</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#2f8d46' }}>{calls.toLocaleString()}</div>
            <div style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>of {limit === Infinity ? '∞' : limit.toLocaleString()}</div>
          </div>
        </div>
        <div style={{ background: '#e8f5ec', borderRadius: 999, height: 12, overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: pct > 80 ? 'linear-gradient(90deg,#f59e0b,#ef4444)' : 'linear-gradient(90deg,#2f8d46,#43b563)', borderRadius: 999, transition: 'width 1s ease' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
          <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>0</span>
          <span style={{ fontSize: 13, color: pct > 80 ? '#ef4444' : '#2f8d46', fontWeight: 800 }}>{pct.toFixed(1)}% used</span>
          <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>{limit === Infinity ? '∞' : limit.toLocaleString()}</span>
        </div>
      </div>

      {/* Quick info */}
      <div style={{ background: 'linear-gradient(135deg,#1a5c2d,#2f8d46)', borderRadius: 20, padding: 28, color: 'white' }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 8px' }}>🚀 Gateway Endpoint</h2>
        <p style={{ margin: '0 0 16px', opacity: 0.85, fontSize: 14, fontWeight: 500 }}>Use this base URL to route API requests through MeterFlow:</p>
        <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: 12, padding: '14px 20px', fontFamily: 'monospace', fontSize: 15, fontWeight: 700, letterSpacing: 0.5 }}>
          http://localhost:8080/gateway/<span style={{ color: '#86efac' }}>{'{'}apiId{'}'}</span>/<span style={{ color: '#86efac' }}>**</span>
        </div>
        <p style={{ margin: '12px 0 0', opacity: 0.7, fontSize: 13, fontWeight: 500 }}>Send <code style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 4, padding: '2px 6px' }}>x-api-key</code> header with every request.</p>
      </div>
    </div>
  );
}
