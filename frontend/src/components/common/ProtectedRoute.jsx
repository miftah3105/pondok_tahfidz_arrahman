import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

function ProtectedRoute({ allowedRoles = [] }) {
  const { user, akun, loading } = useAuth();

  // Menunggu proses pemeriksaan autentikasi.
  if (loading) {
    return (
      <div className="auth-loading">
        <p>Memeriksa akun...</p>
      </div>
    );
  }

  // Jika belum login, arahkan ke halaman login.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Jika data akun tidak ditemukan, arahkan ke login.
  if (!akun) {
    return <Navigate to="/login" replace />;
  }

  // Jika akun tidak aktif, arahkan ke login.
  if (!akun.status_aktif) {
    return <Navigate to="/login" replace />;
  }

  // Jika peran tidak sesuai, arahkan ke dashboard sesuai peran.
  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(akun.peran)
  ) {
    if (akun.peran === "admin") {
      return <Navigate to="/admin" replace />;
    }

    if (akun.peran === "wali") {
      return <Navigate to="/wali" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  // Jika semua pemeriksaan berhasil, tampilkan halaman.
  return <Outlet />;
}

export default ProtectedRoute;