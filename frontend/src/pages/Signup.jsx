import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/signup', { name, email, password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      if (err.response?.data?.errors) {
        setError(err.response.data.errors.map(e => e.defaultMessage || e.msg).join(', '));
      } else {
        setError(err.response?.data?.message || 'Failed to create account');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb',
    borderRadius: 10, fontSize: 15, outline: 'none', fontFamily: 'inherit',
    boxSizing: 'border-box', transition: 'border-color 0.2s'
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
          <div style={{ fontSize: 56, marginBottom: 16 }}>🚀</div>
          <h1 style={{ fontSize: 36, fontWeight: 900, margin: '0 0 16px', letterSpacing: -1 }}>Start building today</h1>
          <p style={{ fontSize: 17, opacity: 0.9, lineHeight: 1.7, fontWeight: 500 }}>
            Join thousands of developers using MeterFlow to power their API infrastructure.
          </p>
          <div style={{ marginTop: 48, background: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 24, backdropFilter: 'blur(4px)', textAlign: 'left' }}>
            <div style={{ fontSize: 14, fontWeight: 700, opacity: 0.7, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Free plan includes:</div>
            {['1,000 API requests/month', 'API key management', 'Real-time request logs', 'Redis rate limiting'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: 15, fontWeight: 600 }}>
                <span style={{ color: '#86efac' }}>✓</span> {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #2f8d46, #43b563)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>⚡</div>
              <span style={{ fontSize: 28, fontWeight: 900, color: '#1a5c2d' }}>MeterFlow</span>
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: '#111', margin: '0 0 6px' }}>Create your account</h2>
            <p style={{ color: '#6b7280', fontSize: 15, margin: 0, fontWeight: 500 }}>Free forever. No credit card required.</p>
          </div>

          <div style={{ background: 'white', borderRadius: 20, padding: '40px 36px', boxShadow: '0 4px 40px rgba(47,141,70,0.12)', border: '1px solid #e8f5ec' }}>
            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '12px 16px', marginBottom: 20, color: '#dc2626', fontSize: 14, fontWeight: 600 }}>⚠️ {error}</div>
            )}
            {success && (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '12px 16px', marginBottom: 20, color: '#15803d', fontSize: 14, fontWeight: 700 }}>✅ Account created! Redirecting...</div>
            )}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Full Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#2f8d46'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Email Address</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#2f8d46'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Password</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="" minLength={6} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#2f8d46'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <button type="submit" disabled={loading}
                style={{ width: '100%', padding: '14px', background: loading ? '#93c4a0' : 'linear-gradient(135deg, #2f8d46, #43b563)', color: 'white', border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 15px rgba(47,141,70,0.3)', marginTop: 4 }}>
                {loading ? '⏳ Creating account...' : '🚀 Create free account'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: 24, paddingTop: 24, borderTop: '1px solid #f3f4f6' }}>
              <span style={{ color: '#6b7280', fontSize: 14, fontWeight: 500 }}>Already have an account? </span>
              <Link to="/login" style={{ color: '#2f8d46', fontWeight: 800, fontSize: 14, textDecoration: 'none' }}>Sign in →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
