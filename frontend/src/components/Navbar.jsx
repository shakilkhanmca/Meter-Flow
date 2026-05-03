import useAuth from '../store/useAuth';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header style={{
      height: 64, background: 'white', borderBottom: '1px solid #e8f5ec',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 32px', fontFamily: "'Inter','Segoe UI',sans-serif",
      boxShadow: '0 1px 8px rgba(47,141,70,0.08)', flexShrink: 0, zIndex: 10
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 14, color: '#6b7280', fontWeight: 600 }}>Welcome back,</span>
        <span style={{ fontSize: 15, color: '#1a5c2d', fontWeight: 800 }}>{user?.name} 👋</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', background: '#f0faf4', borderRadius: 50, border: '1px solid #c3e6cb' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#2f8d46,#43b563)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: 14 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#111' }}>{user?.email}</div>
            <div style={{ fontSize: 11, color: '#2f8d46', fontWeight: 700, textTransform: 'uppercase' }}>{user?.plan} plan</div>
          </div>
        </div>
        <button onClick={() => { logout(); navigate('/login'); }}
          style={{ padding: '8px 20px', borderRadius: 10, border: '2px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}
          onMouseOver={e => { e.currentTarget.style.background = '#dc2626'; e.currentTarget.style.color = 'white'; }}
          onMouseOut={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; }}>
          Sign out
        </button>
      </div>
    </header>
  );
}
