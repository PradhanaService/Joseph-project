import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import AdminDashboard from './pages/admin/Dashboard';
import CoachDashboard from './pages/coach/Dashboard';

function ReportScreen() {
  const params = new URLSearchParams(window.location.search);
  const screen = params.get('screen') ?? 'admin';

  if (screen === 'coach') {
    return <CoachDashboard />;
  }

  return <AdminDashboard />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ReportScreen />
  </StrictMode>,
);
