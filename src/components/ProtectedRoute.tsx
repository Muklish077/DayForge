import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <div className="screen-center"><div className="spinner" /><p>Restoring your session…</p></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.email_confirmed_at && !user.confirmed_at) {
    return <Navigate to={`/verify-email?email=${encodeURIComponent(user.email ?? "")}`} replace />;
  }
  return <Outlet />;
}
