import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function ProtectedRoute({ allowedRole, children }) {
  const { user, akun, loading } = useAuth();

  if (loading) {
    return <p>Memeriksa autentikasi...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!akun) {
    return <p>Akun tidak ditemukan atau tidak memiliki akses.</p>;
  }

  if (akun.peran !== allowedRole) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;