import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { isAdminAuthenticated, logoutAdmin } from './utils/adminAuth';

export default function App() {
  const [authenticated, setAuthenticated] = useState(() => isAdminAuthenticated());

  const handleLogout = () => {
    logoutAdmin();
    setAuthenticated(false);
  };

  if (!authenticated) {
    return <AdminLogin onLoginSuccess={() => setAuthenticated(true)} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminDashboard onLogout={handleLogout} />} />
        <Route path="/jobs" element={<AdminDashboard onLogout={handleLogout} />} />
        <Route path="/hackathons" element={<AdminDashboard onLogout={handleLogout} />} />
        <Route path="/featured" element={<AdminDashboard onLogout={handleLogout} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
