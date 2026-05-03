import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Apis() {
  const [apis, setApis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newApi, setNewApi] = useState({ name: '', targetUrl: '' });
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Gateway Tester State
  const [testApiId, setTestApiId] = useState('');
  const [testApiKey, setTestApiKey] = useState('');
  const [testPath, setTestPath] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [testLoading, setTestLoading] = useState(false);

  const fetchApis = async () => {
    try {
      const { data } = await api.get('/apis');
      setApis(Array.isArray(data) ? data : []);
    } catch (e) { setApis([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchApis(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/apis', newApi);
      setShowModal(false);
      setNewApi({ name: '', targetUrl: '' });
      fetchApis();
    } catch { alert('Failed to create API'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this API? This cannot be undone.')) return;
    try { await api.delete(`/apis/${id}`); fetchApis(); }
    catch { alert('Failed to delete'); }
  };

  const copyGatewayUrl = (id) => {
    navigator.clipboard.writeText(`http://localhost:8080/gateway/${id}/`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleTestGateway = async (e) => {
    e.preventDefault();
    if (!testApiId || !testApiKey) return alert('Please select an API and provide your API Key');
    
    setTestLoading(true);
    setTestResult(null);
    const start = Date.now();
    
    try {
      const formattedPath = testPath ? (testPath.startsWith('/') ? testPath : '/' + testPath) : '/users/1';
      const url = `http://localhost:8080/gateway/${testApiId}${formattedPath}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'x-api-key': testApiKey }
      });
      
      const latency = Date.now() - start;
      const status = response.status;
      const contentType = response.headers.get('content-type') || '';
      const rawText = await response.text();

      let displayData;
      if (contentType.includes('application/json') || rawText.trim().startsWith('{') || rawText.trim().startsWith('[')) {
        // It's JSON — pretty print it
        try {
          displayData = JSON.stringify(JSON.parse(rawText), null, 2);
        } catch {
          displayData = rawText;
        }
      } else if (rawText.trim().startsWith('<')) {
        // It's HTML — show a helpful message instead of raw HTML
        displayData = `⚠️  The target URL returned an HTML page (not JSON data).\n\nThis usually means you hit the ROOT of the website.\n\nFix: Add an endpoint path like /users/1 or /posts/1\n\nExample path: /users/1\nExample path: /posts/5`;
      } else {
        displayData = rawText;
      }
      
      setTestResult({ status, latency, data: displayData });
    } catch (e) {
      setTestResult({ status: 'NETWORK_ERROR', latency: Date.now() - start, data: `❌ Network Error: ${e.message}\n\nMake sure:\n1. The backend is running on port 8080\n2. Your API key is freshly generated\n3. The API is registered and active` });
    } finally {
      setTestLoading(false);
    }
  };

  const inputStyle = { width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };

  return (
    <div style={{ padding: 32, fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f8fdfb', minHeight: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: '#111', margin: '0 0 6px' }}>Registered APIs</h1>
          <p style={{ color: '#6b7280', fontSize: 15, margin: 0, fontWeight: 500 }}>Proxy and monitor your backend services</p>
        </div>
        <button onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', background: 'linear-gradient(135deg,#2f8d46,#43b563)', color: 'white', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 15px rgba(47,141,70,0.3)', display: 'flex', alignItems: 'center', gap: 8 }}>
          ➕ Register API
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#6b7280', fontWeight: 700, fontSize: 18 }}>⏳ Loading your APIs...</div>
      ) : apis.length === 0 ? (
        <div style={{ background: 'white', borderRadius: 20, padding: 60, textAlign: 'center', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '2px dashed #c3e6cb' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🌐</div>
          <h3 style={{ fontSize: 22, fontWeight: 800, color: '#111', margin: '0 0 8px' }}>No APIs registered yet</h3>
          <p style={{ color: '#6b7280', fontSize: 15, fontWeight: 500, margin: '0 0 24px' }}>Register your first backend service to start routing traffic through MeterFlow.</p>
          <button onClick={() => setShowModal(true)}
            style={{ padding: '12px 28px', background: 'linear-gradient(135deg,#2f8d46,#43b563)', color: 'white', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
            Register your first API
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {apis.map(a => (
            <div key={a.id} style={{ background: 'white', borderRadius: 18, padding: 24, boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #e8f5ec', transition: 'all 0.2s' }}
              onMouseOver={e => { e.currentTarget.style.boxShadow = '0 8px 30px rgba(47,141,70,0.15)'; e.currentTarget.style.borderColor = '#86efac'; }}
              onMouseOut={e => { e.currentTarget.style.boxShadow = '0 2px 16px rgba(0,0,0,0.06)'; e.currentTarget.style.borderColor = '#e8f5ec'; }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: '#111', margin: 0, flex: 1, marginRight: 12 }}>{a.name}</h3>
                <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', background: a.active ? '#dcfce7' : '#fee2e2', color: a.active ? '#15803d' : '#dc2626', flexShrink: 0 }}>
                  {a.active ? '● ACTIVE' : '○ INACTIVE'}
                </span>
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>🎯</span> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.targetUrl}</span>
              </div>
              <div style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600, marginBottom: 16 }}>
                ⚡ {a.rateLimitMaxRequests} req/{a.rateLimitWindowMs / 1000}s
              </div>
              <div style={{ paddingTop: 16, borderTop: '1px solid #f3f4f6', display: 'flex', gap: 8 }}>
                <button onClick={() => copyGatewayUrl(a.id)}
                  style={{ flex: 1, padding: '10px', background: copiedId === a.id ? '#dcfce7' : '#f0faf4', border: '1px solid #c3e6cb', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', color: '#2f8d46', transition: 'all 0.2s' }}>
                  {copiedId === a.id ? '✅ Copied!' : '📋 Copy Gateway URL'}
                </button>
                <button onClick={() => handleDelete(a.id)}
                  style={{ padding: '10px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', color: '#dc2626' }}>
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Gateway Tester UI */}
      {apis.length > 0 && (
        <div style={{ marginTop: 40, background: 'white', borderRadius: 20, boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
          <div style={{ padding: '24px 32px', background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: '#111', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              🧪 Visual Gateway Tester
            </h2>
            <p style={{ color: '#6b7280', fontSize: 14, margin: '4px 0 0', fontWeight: 500 }}>
              Test your API Gateway directly from the browser. No Terminal or Postman required.
            </p>
          </div>
          
          <div style={{ display: 'flex', flexWrap: 'wrap' }}>
            {/* Inputs Section */}
            <div style={{ flex: '1 1 300px', padding: 32, borderRight: '1px solid #e5e7eb' }}>
              <form onSubmit={handleTestGateway} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#374151', marginBottom: 6, textTransform: 'uppercase' }}>Select Target API</label>
                  <select style={{...inputStyle, padding: '10px'}} value={testApiId} onChange={e => setTestApiId(e.target.value)} required>
                    <option value="" disabled>Choose an API...</option>
                    {apis.map(a => <option key={a.id} value={a.id}>{a.name} ({a.targetUrl})</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#374151', marginBottom: 6, textTransform: 'uppercase' }}>Your Secret API Key</label>
                  <input style={{...inputStyle, padding: '10px'}} type="password" placeholder="mf_..." value={testApiKey} onChange={e => setTestApiKey(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#374151', marginBottom: 6, textTransform: 'uppercase' }}>Endpoint Path</label>
                  <input style={{...inputStyle, padding: '10px'}} type="text" placeholder="/users/1" value={testPath} onChange={e => setTestPath(e.target.value)} />
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 6, fontWeight: 600 }}>
                    Examples: <code style={{background:'#f3f4f6',padding:'1px 4px',borderRadius:4}}>/users/1</code> &nbsp;
                    <code style={{background:'#f3f4f6',padding:'1px 4px',borderRadius:4}}>/posts/1</code> &nbsp;
                    <code style={{background:'#f3f4f6',padding:'1px 4px',borderRadius:4}}>/todos/1</code>
                  </div>
                </div>
                <button type="submit" disabled={testLoading}
                  style={{ marginTop: 8, padding: '14px', background: testLoading ? '#9ca3af' : 'linear-gradient(135deg,#2f8d46,#43b563)', color: 'white', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 800, cursor: testLoading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  {testLoading ? '⏳ Sending Request...' : '🚀 Send Request Through Gateway'}
                </button>
              </form>
            </div>

            {/* Output Section */}
            <div style={{ flex: '2 1 400px', background: '#111827', color: '#e5e7eb', padding: 32, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1 }}>Terminal Output</div>
                {testResult && (
                  <div style={{ display: 'flex', gap: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, padding: '4px 10px', borderRadius: 6, background: testResult.status === 200 ? '#064e3b' : '#7f1d1d', color: testResult.status === 200 ? '#34d399' : '#fca5a5' }}>
                      Status: {testResult.status}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, padding: '4px 10px', borderRadius: 6, background: '#1f2937', color: '#9ca3af' }}>
                      Latency: {testResult.latency}ms
                    </span>
                  </div>
                )}
              </div>
              
              <div style={{ flex: 1, background: '#030712', borderRadius: 12, padding: 20, fontFamily: 'monospace', fontSize: 13, overflowY: 'auto', maxHeight: 300, border: '1px solid #374151', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                {!testResult && !testLoading && <span style={{ color: '#4b5563' }}>// Awaiting gateway request...</span>}
                {testLoading && <span style={{ color: '#fbbf24' }}>// Forwarding request through MeterFlow gateway...</span>}
                {testResult && testResult.data}
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ background: 'white', borderRadius: 24, padding: 40, width: '100%', maxWidth: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ fontSize: 32, textAlign: 'center', marginBottom: 8 }}>🌐</div>
            <h2 style={{ fontSize: 24, fontWeight: 900, color: '#111', textAlign: 'center', margin: '0 0 4px' }}>Register New API</h2>
            <p style={{ color: '#6b7280', textAlign: 'center', fontSize: 14, fontWeight: 500, margin: '0 0 28px' }}>Add a backend service to route through MeterFlow</p>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>API Name</label>
                <input required style={inputStyle} placeholder="" value={newApi.name} onChange={e => setNewApi({ ...newApi, name: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#2f8d46'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Target URL</label>
                <input required type="url" style={inputStyle} placeholder="" value={newApi.targetUrl} onChange={e => setNewApi({ ...newApi, targetUrl: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#2f8d46'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" onClick={() => setShowModal(false)}
                  style={{ flex: 1, padding: '13px', border: '2px solid #e5e7eb', borderRadius: 12, background: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: 15, color: '#374151' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  style={{ flex: 1, padding: '13px', background: 'linear-gradient(135deg,#2f8d46,#43b563)', border: 'none', borderRadius: 12, color: 'white', fontWeight: 800, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'inherit', fontSize: 15, boxShadow: '0 4px 15px rgba(47,141,70,0.3)' }}>
                  {saving ? '⏳ Saving...' : '✅ Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
