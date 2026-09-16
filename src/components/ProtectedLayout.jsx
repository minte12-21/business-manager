// components/ProtectedLayout.jsx
import { Navigate, Outlet } from 'react-router-dom';
import Sidebar from './Sidebar/Sidebar.jsx';

export default function ProtectedLayout() {
  const token = localStorage.getItem('bm_token');
  if (!token) return <Navigate to="/login" replace />;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}
