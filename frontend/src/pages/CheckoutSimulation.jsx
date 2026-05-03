import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import useAuth from '../store/useAuth';

export default function CheckoutSimulation() {
  const [searchParams] = useSearchParams();
  const plan = searchParams.get('plan') || 'pro';
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [name, setName] = useState(user?.name || '');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const PLAN_DETAILS = {
    basic: { name: 'Basic Plan', price: '$9.00' },
    pro: { name: 'Pro Plan', price: '$29.00' },
    enterprise: { name: 'Enterprise Plan', price: '$99.00' }
  };
  
  const details = PLAN_DETAILS[plan] || PLAN_DETAILS.pro;

  // Format Card Number (XXXX XXXX XXXX XXXX)
  const handleCardChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    let formatted = '';
    for (let i = 0; i < val.length; i++) {
      if (i > 0 && i % 4 === 0) formatted += ' ';
      formatted += val[i];
    }
    setCardNumber(formatted.substring(0, 19));
  };

  // Format Expiry (MM/YY)
  const handleExpiryChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    let formatted = val;
    if (val.length > 2) {
      formatted = val.substring(0, 2) + '/' + val.substring(2, 4);
    }
    setExpiry(formatted);
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');

    // Basic Validation
    if (cardNumber.replace(/\s/g, '').length !== 16) {
      return setError('Please enter a valid 16-digit card number.');
    }
    if (expiry.length !== 5) {
      return setError('Please enter a valid expiry date (MM/YY).');
    }
    if (cvc.length < 3) {
      return setError('Please enter a valid CVC.');
    }

    setProcessing(true);

    try {
      // Simulate network latency for realism
      await new Promise(resolve => setTimeout(resolve, 2000));

      const { data } = await api.post('/billing/process-demo-payment', { plan });
      
      if (data.success) {
        updateUser({ plan: data.plan });
        // Redirect back to billing with success flag
        navigate(`/billing?success=true&plan=${plan}`);
      }
    } catch (err) {
      setError('Payment failed: ' + (err.response?.data?.error || err.message));
      setProcessing(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fdfb', fontFamily: "'Inter','Segoe UI',sans-serif" }}>
      
      {/* Left Side - Summary */}
      <div style={{ flex: 1, background: '#111827', color: 'white', padding: '60px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40 }}>
            <div style={{ width: 24, height: 24, background: '#2f8d46', borderRadius: 6, display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' }}>⚡</div>
            <span style={{ fontSize: 20, fontWeight: 800 }}>MeterFlow</span>
          </div>

          <h2 style={{ fontSize: 16, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Subscribe to</h2>
          <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8 }}>{details.name}</h1>
          <div style={{ fontSize: 48, fontWeight: 900, color: '#86efac', marginBottom: 40 }}>{details.price}<span style={{ fontSize: 18, color: '#9ca3af' }}>/month</span></div>
          
          <div style={{ borderTop: '1px solid #374151', paddingTop: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: '#d1d5db' }}>
              <span>MeterFlow {details.name}</span>
              <span>{details.price}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: '#d1d5db' }}>
              <span>Tax</span>
              <span>$0.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, paddingTop: 24, borderTop: '1px solid #374151', fontSize: 20, fontWeight: 800 }}>
              <span>Total due today</span>
              <span>{details.price}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Payment Form */}
      <div style={{ flex: 1, padding: '60px 40px', display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 32 }}>Payment Details</h2>
          
          {error && (
            <div style={{ padding: 16, background: '#fee2e2', color: '#b91c1c', borderRadius: 12, marginBottom: 24, fontSize: 14, fontWeight: 600 }}>
              {error}
            </div>
          )}

          <form onSubmit={handlePay} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 8, color: '#374151' }}>Cardholder Name</label>
              <input 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                required
                disabled={processing}
                style={{ width: '100%', padding: '14px', borderRadius: 10, border: '1px solid #d1d5db', fontSize: 16, fontFamily: 'inherit' }} 
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 8, color: '#374151' }}>Card Information</label>
              <div style={{ borderRadius: 10, border: '1px solid #d1d5db', overflow: 'hidden', background: 'white' }}>
                <input 
                  type="text" 
                  placeholder="Card number (e.g. 4242 4242 4242 4242)"
                  value={cardNumber}
                  onChange={handleCardChange}
                  required
                  disabled={processing}
                  style={{ width: '100%', padding: '14px', border: 'none', borderBottom: '1px solid #d1d5db', fontSize: 16, fontFamily: 'inherit', outline: 'none' }} 
                />
                <div style={{ display: 'flex' }}>
                  <input 
                    type="text" 
                    placeholder="MM / YY"
                    value={expiry}
                    onChange={handleExpiryChange}
                    required
                    disabled={processing}
                    style={{ width: '50%', padding: '14px', border: 'none', borderRight: '1px solid #d1d5db', fontSize: 16, fontFamily: 'inherit', outline: 'none' }} 
                  />
                  <input 
                    type="text" 
                    placeholder="CVC"
                    value={cvc}
                    onChange={e => setCvc(e.target.value.replace(/\D/g, '').substring(0, 4))}
                    required
                    disabled={processing}
                    style={{ width: '50%', padding: '14px', border: 'none', fontSize: 16, fontFamily: 'inherit', outline: 'none' }} 
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={processing}
              style={{ 
                marginTop: 16, width: '100%', padding: '16px', background: processing ? '#9ca3af' : '#2f8d46', color: 'white', 
                border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 800, cursor: processing ? 'not-allowed' : 'pointer',
                display: 'flex', justifyContent: 'center', alignItems: 'center', transition: 'background 0.2s'
              }}
            >
              {processing ? (
                <>
                  <svg style={{ animation: 'spin 1s linear infinite', height: 20, width: 20, marginRight: 10 }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : `Pay ${details.price}`}
            </button>
            <p style={{ textAlign: 'center', fontSize: 13, color: '#6b7280', marginTop: 16 }}>
              🔒 Powered by <b>MeterFlow Billing</b> (Simulation)
            </p>
          </form>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}} />
    </div>
  );
}
