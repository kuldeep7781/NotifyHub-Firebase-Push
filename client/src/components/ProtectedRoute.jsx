import { Navigate } from "react-router-dom";
export default function ProtectedRoute({ user, loading, children }) {
  if (loading) return <div className="center">Checking session…</div>;
  return user ? children : <Navigate to="/" replace />;
}
