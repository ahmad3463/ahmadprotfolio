import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';

export function AdminRoot() {
  return <AuthProvider><Outlet /></AuthProvider>;
}
export function RequireAuth() {
  const { admin, checking } = useAuth();
  const loc = useLocation();
  if (checking) return <div className="grid min-h-screen place-items-center text-sm text-muted">Loading…</div>;
  return admin ? <Outlet /> : <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;
}
