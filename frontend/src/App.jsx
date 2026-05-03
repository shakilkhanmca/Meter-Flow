import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import useAuth from './store/useAuth';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Apis from './pages/Apis';
import ApiKeys from './pages/ApiKeys';
import Billing from './pages/Billing';
import CheckoutSimulation from './pages/CheckoutSimulation';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

const Layout = ({ children }) => {
  const user = useAuth((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: "'Inter','Segoe UI',sans-serif" }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Navbar />
        <main style={{ flex: 1, overflow: 'auto', background: '#f8fdfb' }}>
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  const user = useAuth((s) => s.user);
  return (
    <Router>
      <Routes>
        <Route path="/login"    element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/signup"   element={user ? <Navigate to="/dashboard" /> : <Signup />} />
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/apis"     element={<Layout><Apis /></Layout>} />
        <Route path="/api-keys" element={<Layout><ApiKeys /></Layout>} />
        <Route path="/billing"  element={<Layout><Billing /></Layout>} />
        <Route path="/checkout" element={<CheckoutSimulation />} />
        <Route path="*"         element={<Navigate to={user ? "/dashboard" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;
