import { NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../store/useAuth';

const NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/apis', label: 'APIs', icon: '🌐' },
  { path: '/api-keys', label: 'API Keys', icon: '🔑' },
  { path: '/billing', label: 'Billing', icon: '💳' },
];

export default function Sidebar() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  return (
    <aside style={{
      width: 260, background: 'linear-gradient(180deg, #1a5c2d 0%, #2f8d46 100%)',
      display: 'flex', flexDirection: 'column', fontFamily: "'Inter','Segoe UI',sans-serif",
      boxShadow: '4px 0 20px rgba(0,0,0,0.15)', flexShrink: 0
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 24px', borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, backdropFilter: 'blur(4px)' }}>⚡</div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: 'white', letterSpacing: -0.5 }}>MeterFlow</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>API Gateway</div>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, color: 'white' }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>{user?.name}</div>
            <div style={{ display: 'inline-block', fontSize: 10, fontWeight: 800, color: '#2f8d46', background: '#86efac', borderRadius: 6, padding: '2px 8px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {user?.plan || 'FREE'}
            </div>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav style={{ flex: 1, padding: '16px 12px' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1, padding: '0 12px', marginBottom: 8 }}>Navigation</div>
        {NAV.map(({ path, label, icon }) => (
          <NavLink key={path} to={path} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
            borderRadius: 12, marginBottom: 4, textDecoration: 'none', fontWeight: 700, fontSize: 15,
            transition: 'all 0.2s',
            background: isActive ? 'rgba(255,255,255,0.2)' : 'transparent',
            color: isActive ? 'white' : 'rgba(255,255,255,0.75)',
            boxShadow: isActive ? '0 2px 12px rgba(0,0,0,0.15)' : 'none',
            borderLeft: isActive ? '3px solid #86efac' : '3px solid transparent',
          })}>
            <span style={{ fontSize: 20 }}>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
        <button onClick={() => { logout(); navigate('/login'); }}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'rgba(255,255,255,0.8)', fontFamily: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.3)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
          <span style={{ fontSize: 20 }}>🚪</span> Sign out
        </button>
      </div>
    </aside>
  );
}
