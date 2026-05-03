import { useEffect, useState } from 'react';
import api from '../api/axios';
import useAuth from '../store/useAuth';

const PLANS = [
  { id: 'free', name: 'Free', price: '$0', period: '/month', color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb', features: ['1,000 requests/month', 'API key management', 'Basic logging', 'Community support'] },
  { id: 'basic', name: 'Basic', price: '$9', period: '/month', color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe', features: ['10,000 requests/month', 'API key management', 'Full request logs', 'Email support', 'Custom rate limits'] },
  { id: 'pro', name: 'Pro', price: '$29', period: '/month', color: '#2f8d46', bg: '#f0faf4', border: '#86efac', recommended: true, features: ['100,000 requests/month', 'Advanced analytics', 'Priority rate limits', 'Priority support', 'Usage alerts'] },
  { id: 'enterprise', name: 'Enterprise', price: '$99', period: '/month', color: '#7c3aed', bg: '#f5f3ff', border: '#c4b5fd', features: ['Unlimited requests', 'Dedicated gateway', 'SLA guarantee', '24/7 phone support', 'Custom integrations'] },
];

export default function Billing() {
  const [usage, setUsage] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(null);
  const { user, updateUser } = useAuth();

  useEffect(() => {
    const load = async () => {
      try {
        const [u, h] = await Promise.all([api.get('/billing/usage'), api.get('/billing/history')]);
        if (u.data.success) setUsage(u.data.usage);
        if (h.data.success) setHistory(h.data.history);
      } catch (e) { /* backend not running */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleUpgrade = async (planId) => {
    if (planId === user?.plan) return;
    setUpgrading(planId);
    try {
      const { data } = await api.post('/billing/create-order', { plan: planId });

      if (data.url) {
        // Real Stripe checkout or Simulated checkout redirect
        window.location.href = data.url;
      } else if (data.success) {
        // Free plan downgrade
        updateUser({ plan: planId });
        alert(`✅ ${data.message || 'Plan updated successfully!'}`);
        window.location.reload();
      }
    } catch (e) {
      const errMsg = e.response?.data?.error || e.message || 'Unknown error';
      alert(`❌ Upgrade failed: ${errMsg}`);
    } finally {
      setUpgrading(null);
    }
  };

  useEffect(() => {
    // If we just returned from a successful checkout
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      const plan = params.get('plan');
      // Ensure frontend state gets updated with the new plan if needed
      // (Backend already updated it)
      if (plan && user && user.plan !== plan) {
        updateUser({ plan });
      }
      // Remove query params from URL without reloading
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [user, updateUser]);

  const planLimits = { free: 1000, basic: 10000, pro: 100000, enterprise: Infinity };
  const limit = planLimits[user?.plan] || 1000;
  const calls = usage?.apiCallCount || 0;
  const pct = limit === Infinity ? 0 : Math.min((calls / limit) * 100, 100);

  return (
    <div style={{ padding: 32, fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f8fdfb', minHeight: '100%' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#111', margin: '0 0 6px' }}>Billing & Usage</h1>
        <p style={{ color: '#6b7280', fontSize: 15, margin: 0, fontWeight: 500 }}>Manage your subscription and monitor API consumption</p>
      </div>

      {/* Usage Card */}
      <div style={{ background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #e8f5ec', marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: '#111', margin: '0 0 4px' }}>Current Usage</h2>
            <p style={{ color: '#6b7280', fontSize: 14, margin: 0, fontWeight: 500 }}>Month: {new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })}</p>
          </div>
          <div style={{ textAlign: 'right', padding: '10px 20px', background: '#f0faf4', borderRadius: 12, border: '1px solid #c3e6cb' }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>Current Plan</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#2f8d46' }}>{user?.plan?.toUpperCase()}</div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#374151' }}>API Calls Used</span>
          <span style={{ fontSize: 16, fontWeight: 900, color: '#111' }}>{calls.toLocaleString()} / {limit === Infinity ? '∞' : limit.toLocaleString()}</span>
        </div>
        <div style={{ background: '#e8f5ec', borderRadius: 999, height: 14, overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: pct > 80 ? 'linear-gradient(90deg,#f59e0b,#ef4444)' : 'linear-gradient(90deg,#2f8d46,#43b563)', borderRadius: 999, transition: 'width 1s' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
          <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>0 requests</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: pct > 80 ? '#ef4444' : '#2f8d46' }}>{pct.toFixed(1)}% consumed</span>
          <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>{limit === Infinity ? 'Unlimited' : `${limit.toLocaleString()} requests`}</span>
        </div>
      </div>

      {/* Plans Grid */}
      <h2 style={{ fontSize: 26, fontWeight: 900, color: '#111', margin: '0 0 20px' }}>Upgrade Your Plan</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 40 }}>
        {PLANS.map(plan => {
          const isCurrent = user?.plan === plan.id;
          return (
            <div key={plan.id} style={{
              background: isCurrent ? plan.bg : 'white', borderRadius: 20, padding: 28,
              border: `2px solid ${isCurrent ? plan.color : '#e5e7eb'}`,
              boxShadow: isCurrent ? `0 4px 20px ${plan.color}30` : '0 2px 10px rgba(0,0,0,0.05)',
              position: 'relative', transition: 'all 0.2s'
            }}
              onMouseOver={e => { if (!isCurrent) { e.currentTarget.style.borderColor = plan.color; e.currentTarget.style.boxShadow = `0 8px 30px ${plan.color}25`; } }}
              onMouseOut={e => { if (!isCurrent) { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)'; } }}>
              {plan.recommended && (
                <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg,#2f8d46,#43b563)', color: 'white', fontSize: 11, fontWeight: 900, padding: '4px 16px', borderRadius: 20, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  ⭐ Recommended
                </div>
              )}
              {isCurrent && (
                <div style={{ position: 'absolute', top: 16, right: 16, background: plan.color, color: 'white', fontSize: 11, fontWeight: 900, padding: '4px 12px', borderRadius: 20, textTransform: 'uppercase' }}>
                  ✓ Current
                </div>
              )}
              <div style={{ fontSize: 18, fontWeight: 900, color: '#111', marginBottom: 4 }}>{plan.name}</div>
              <div style={{ marginBottom: 20 }}>
                <span style={{ fontSize: 36, fontWeight: 900, color: plan.color }}>{plan.price}</span>
                <span style={{ fontSize: 14, color: '#9ca3af', fontWeight: 600 }}>{plan.period}</span>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {plan.features.map(f => (
                  <li key={f} style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <span style={{ color: plan.color, fontWeight: 900, flexShrink: 0 }}>✓</span> {f}
                  </li>
                ))}
              </ul>
              <button onClick={() => handleUpgrade(plan.id)} disabled={isCurrent || upgrading === plan.id}
                style={{
                  width: '100%', padding: '12px', border: 'none', borderRadius: 12, fontWeight: 800, cursor: isCurrent ? 'default' : 'pointer', fontFamily: 'inherit', fontSize: 14, transition: 'all 0.2s',
                  background: isCurrent ? '#f3f4f6' : `${plan.color}`,
                  color: isCurrent ? '#9ca3af' : 'white',
                  boxShadow: isCurrent ? 'none' : `0 4px 12px ${plan.color}40`
                }}>
                {isCurrent ? 'Current Plan' : upgrading === plan.id ? '⏳ Processing...' : `Upgrade to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* History Table */}
      {history.length > 0 && (
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111', margin: '0 0 16px' }}>Billing History</h2>
          <div style={{ background: 'white', borderRadius: 20, overflow: 'hidden', border: '1px solid #e8f5ec', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f0faf4', borderBottom: '1px solid #e8f5ec' }}>
                  {['Month', 'Plan', 'API Calls', 'Amount'].map(h => (
                    <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 12, fontWeight: 800, color: '#2f8d46', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id} style={{ borderBottom: '1px solid #f9fafb' }}>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: '#111' }}>{h.month}</td>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: '#2f8d46', textTransform: 'uppercase', fontSize: 13 }}>{h.plan}</td>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: '#374151' }}>{(h.apiCallCount || 0).toLocaleString()}</td>
                    <td style={{ padding: '14px 20px', fontWeight: 800, color: '#111' }}>${h.billedAmount || '0.00'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
