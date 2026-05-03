import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function ApiKeys() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [generatedKey, setGeneratedKey] = useState(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchKeys = async () => {
    try {
      const { data } = await api.get('/apikeys');
      setKeys(Array.isArray(data) ? data : []);
    } catch (e) { setKeys([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchKeys(); }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/apikeys/generate', { name: newKeyName });
      setGeneratedKey(data.rawKey);
      setNewKeyName('');
      fetchKeys();
    } catch { alert('Failed to generate key'); }
    finally { setSaving(false); }
  };

  const handleRevoke = async (id) => {
    if (!confirm('Revoke this API key? This will immediately block all requests using this key.')) return;
    try { await api.post(`/apikeys/${id}/revoke`); fetchKeys(); }
    catch { alert('Failed to revoke key'); }
  };

  const copyKey = () => {
    if (generatedKey) {
      navigator.clipboard.writeText(generatedKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={{ padding: 32, fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f8fdfb', minHeight: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: '#111', margin: '0 0 6px' }}>API Keys</h1>
          <p style={{ color: '#6b7280', fontSize: 15, margin: 0, fontWeight: 500 }}>Manage access credentials for your gateway</p>
        </div>
        <button onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', background: 'linear-gradient(135deg,#2f8d46,#43b563)', color: 'white', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 15px rgba(47,141,70,0.3)', display: 'flex', alignItems: 'center', gap: 8 }}>
          🔑 Generate Key
        </button>
      </div>


      {/* Table */}
      <div style={{ background: 'white', borderRadius: 20, boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #e8f5ec', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f0faf4', borderBottom: '1px solid #e8f5ec' }}>
              {['Key Name', 'Status', 'Created', 'Last Used', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 12, fontWeight: 800, color: '#2f8d46', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#6b7280', fontWeight: 700 }}>⏳ Loading keys...</td></tr>
            ) : keys.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '60px', textAlign: 'center', color: '#6b7280', fontWeight: 600 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🔑</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#111', marginBottom: 4 }}>No API keys yet</div>
                <div>Generate your first key to authenticate gateway requests</div>
              </td></tr>
            ) : keys.map((k, i) => (
              <tr key={k.id} style={{ borderBottom: i < keys.length - 1 ? '1px solid #f9fafb' : 'none', transition: 'background 0.15s' }}
                onMouseOver={e => e.currentTarget.style.background = '#f8fdfb'}
                onMouseOut={e => e.currentTarget.style.background = 'white'}>
                <td style={{ padding: '16px 20px' }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#111' }}>{k.name}</div>
                  <div style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600, fontFamily: 'monospace', marginTop: 2 }}>ID: {k.id}</div>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <span style={{ padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', background: k.active ? '#dcfce7' : '#fee2e2', color: k.active ? '#15803d' : '#dc2626' }}>
                    {k.active ? '● Active' : '○ Revoked'}
                  </span>
                </td>
                <td style={{ padding: '16px 20px', fontSize: 14, color: '#6b7280', fontWeight: 600 }}>
                  {k.createdAt ? new Date(k.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                </td>
                <td style={{ padding: '16px 20px', fontSize: 14, color: '#6b7280', fontWeight: 600 }}>
                  {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleDateString() : 'Never'}
                </td>
                <td style={{ padding: '16px 20px' }}>
                  {k.active && (
                    <button onClick={() => handleRevoke(k.id)}
                      style={{ padding: '8px 18px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', color: '#dc2626', transition: 'all 0.2s' }}
                      onMouseOver={e => { e.currentTarget.style.background = '#dc2626'; e.currentTarget.style.color = 'white'; }}
                      onMouseOut={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; }}>
                      Revoke
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ background: 'white', borderRadius: 24, padding: 40, width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            {generatedKey ? (
              <>
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                  <div style={{ fontSize: 48, marginBottom: 8 }}>🎉</div>
                  <h2 style={{ fontSize: 22, fontWeight: 900, color: '#111', margin: '0 0 6px' }}>Key Generated!</h2>
                  <p style={{ color: '#dc2626', fontSize: 14, fontWeight: 700, margin: 0 }}>⚠️ Copy this key NOW. You won't be able to see it again.</p>
                </div>
                <div style={{ background: '#f0faf4', border: '2px solid #86efac', borderRadius: 12, padding: '16px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <code style={{ flex: 1, fontSize: 13, fontFamily: 'monospace', color: '#1a5c2d', wordBreak: 'break-all', fontWeight: 700 }}>{generatedKey}</code>
                  <button onClick={copyKey}
                    style={{ padding: '10px 16px', background: copied ? '#dcfce7' : '#2f8d46', border: 'none', borderRadius: 10, color: 'white', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, flexShrink: 0 }}>
                    {copied ? '✅ Copied' : '📋 Copy'}
                  </button>
                </div>
                <button onClick={() => { setShowModal(false); setGeneratedKey(null); }}
                  style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg,#2f8d46,#43b563)', border: 'none', borderRadius: 12, color: 'white', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: 15 }}>
                  I've saved it securely ✓
                </button>
              </>
            ) : (
              <>
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                  <div style={{ fontSize: 40, marginBottom: 8 }}>🔑</div>
                  <h2 style={{ fontSize: 22, fontWeight: 900, color: '#111', margin: '0 0 6px' }}>Generate API Key</h2>
                  <p style={{ color: '#6b7280', fontSize: 14, fontWeight: 500, margin: 0 }}>This key will authenticate requests through your gateway</p>
                </div>
                <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Key Name</label>
                    <input required style={{ width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
                      placeholder="" value={newKeyName} onChange={e => setNewKeyName(e.target.value)}
                      onFocus={e => e.target.style.borderColor = '#2f8d46'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="button" onClick={() => setShowModal(false)}
                      style={{ flex: 1, padding: '13px', border: '2px solid #e5e7eb', borderRadius: 12, background: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: 15, color: '#374151' }}>
                      Cancel
                    </button>
                    <button type="submit" disabled={saving}
                      style={{ flex: 1, padding: '13px', background: 'linear-gradient(135deg,#2f8d46,#43b563)', border: 'none', borderRadius: 12, color: 'white', fontWeight: 800, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'inherit', fontSize: 15 }}>
                      {saving ? '⏳ Generating...' : '🔑 Generate'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
