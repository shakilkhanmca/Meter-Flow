import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../store/useAuth';
import api from '../api/axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login({ id: data.id, name: data.name, email: data.email, role: data.role, plan: data.plan }, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'Inter', 'Segoe UI', sans-serif", backgroundColor: '#f0faf4' }}>
      {/* Left Panel */}
      <div style={{
        flex: 1, background: 'linear-gradient(135deg, #1a5c2d 0%, #2f8d46 60%, #43b563 100%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '60px 40px', color: 'white'
      }} className="hidden lg:flex">
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>⚡</div>
          <h1 style={{ fontSize: 40, fontWeight: 900, margin: '0 0 16px', letterSpacing: -1 }}>MeterFlow</h1>
          <p style={{ fontSize: 18, opacity: 0.9, lineHeight: 1.6, fontWeight: 500 }}>
            The developer-first API gateway. Track usage, apply rate limits, and manage billing — all in one place.
          </p>
          <div style={{ marginTop: 48, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {['✅ API Key Authentication', '✅ Redis Rate Limiting', '✅ Kafka-powered Logging', '✅ Stripe Billing Integration'].map(f => (
              <div key={f} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '12px 20px', fontSize: 15, fontWeight: 600, textAlign: 'left', backdropFilter: 'blur(4px)' }}>{f}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          {/* Logo on mobile */}
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #2f8d46, #43b563)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>⚡</div>
              <span style={{ fontSize: 28, fontWeight: 900, color: '#1a5c2d' }}>MeterFlow</span>
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: '#111', margin: '0 0 6px' }}>Welcome back!</h2>
            <p style={{ color: '#6b7280', fontSize: 15, margin: 0, fontWeight: 500 }}>Sign in to your developer account</p>
          </div>

          <div style={{ background: 'white', borderRadius: 20, padding: '40px 36px', boxShadow: '0 4px 40px rgba(47,141,70,0.12)', border: '1px solid #e8f5ec' }}>
            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '12px 16px', marginBottom: 20, color: '#dc2626', fontSize: 14, fontWeight: 600 }}>
                ⚠️ {error}
              </div>
            )}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Email Address</label>
                <input
                  type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder=""
                  style={{ width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: 10, fontSize: 15, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                  onFocus={e => e.target.style.borderColor = '#2f8d46'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Password</label>
                <input
                  type="password" required value={password} onChange={e => setPassword(e.target.value)}
                  placeholder=""
                  style={{ width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: 10, fontSize: 15, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                  onFocus={e => e.target.style.borderColor = '#2f8d46'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              <button
                type="submit" disabled={loading}
                style={{ width: '100%', padding: '14px', background: loading ? '#93c4a0' : 'linear-gradient(135deg, #2f8d46, #43b563)', color: 'white', border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', transition: 'all 0.2s', boxShadow: '0 4px 15px rgba(47,141,70,0.3)' }}
              >
                {loading ? '⏳ Signing in...' : '🚀 Sign in'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: 24, paddingTop: 24, borderTop: '1px solid #f3f4f6' }}>
              <span style={{ color: '#6b7280', fontSize: 14, fontWeight: 500 }}>Don't have an account? </span>
              <Link to="/signup" style={{ color: '#2f8d46', fontWeight: 800, fontSize: 14, textDecoration: 'none' }}>Create one →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
