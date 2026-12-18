import { useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import { useApp } from './context/AppContext';
import { useAuth } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import Pos from './pages/Pos';
import Menu from './pages/Menu';
import Tables from './pages/Tables';
import Reservations from './pages/Reservations';
import Orders from './pages/Orders';
import { Login } from './pages/Auth';
import ClientMenu from './pages/ClientMenu';
import SuperAdmin from './pages/SuperAdmin';
import { Customers, DeliveryExecutives, Invoices, Payments, Reports, Settings, Testimonials, Users } from './pages/Other';

function Protected({ children, adminOnly = false }) {
  const { enabled, user, loading, isAdmin } = useAuth();
  const location = useLocation();
  if (!enabled) return children; // Supabase sozlanmagan bo'lsa — demo rejim
  if (loading) return <div className="splash"><span className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  // Mijoz admin oynasiga kira olmaydi — faqat menyu
  if (adminOnly && !isAdmin) return <Navigate to="/menu-view" replace />;
  return children;
}

function Shell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isSuper } = useAuth();
  return (
    <div className="layout">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="content">
          <Routes>
            <Route path="/" element={<Navigate to="/pos" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/pos" element={<Pos />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/tables" element={<Tables />} />
            <Route path="/tables/areas" element={<Tables view="areas" />} />
            <Route path="/tables/qr" element={<Tables view="qr" />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/delivery" element={<DeliveryExecutives />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/invoice" element={<Invoices />} />
            <Route path="/testimonial" element={<Testimonials />} />
            <Route path="/users" element={<Users />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/super" element={isSuper ? <SuperAdmin /> : <Navigate to="/pos" replace />} />
            <Route path="*" element={<Navigate to="/pos" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { toast } = useApp();
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />
        <Route path="/menu-view" element={<Protected><ClientMenu /></Protected>} />
        <Route path="/*" element={<Protected adminOnly><Shell /></Protected>} />
      </Routes>
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
