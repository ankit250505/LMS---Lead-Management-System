import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { api } from './api.js';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Leads from './pages/Leads.jsx';
import LeadForm from './pages/LeadForm.jsx';
import LeadDetail from './pages/LeadDetail.jsx';
import FollowUps from './pages/FollowUps.jsx';
import Reports from './pages/Reports.jsx';

export default function App() {
  // undefined = still checking, null = logged out
  const [operator, setOperator] = useState(undefined);

  // The cookie survives a refresh, so ask the server who we are
  useEffect(() => {
    api('/auth/me')
      .then(setOperator)
      .catch(() => setOperator(null));
  }, []);

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    setOperator(null);
  }

  if (operator === undefined) return <p className="p-6 text-slate-500">Loading...</p>;

  return (
    <Routes>
      <Route
        path="/login"
        element={operator ? <Navigate to="/" replace /> : <Login onLogin={setOperator} />}
      />
      <Route element={<ProtectedRoute operator={operator} />}>
        <Route element={<Layout operator={operator} onLogout={logout} />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/leads/new" element={<LeadForm />} />
          <Route path="/leads/:id" element={<LeadDetail />} />
          <Route path="/leads/:id/edit" element={<LeadForm />} />
          <Route path="/followups" element={<FollowUps />} />
          <Route path="/reports" element={<Reports />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
