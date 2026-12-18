import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  CircleDollarSign,
  FileText,
  Image,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  UsersRound,
} from "lucide-react";
import { supabase } from "../../config/supabase";
import { useAuth } from "../../contexts/AuthContext";
import "./AdminLayout.css";
import "./AdminTheme.css";

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { akun } = useAuth();
  const [loadingLogout, setLoadingLogout] = useState(false);

  const navigasiAdmin = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/pendaftaran", label: "Pendaftaran", icon: ClipboardList },
    { to: "/admin/santri", label: "Data Santri", icon: UsersRound },
    { to: "/admin/tagihan", label: "Tagihan", icon: ReceiptText },
    { to: "/admin/transaksi", label: "Transaksi", icon: CircleDollarSign },
    { to: "/admin/laporan", label: "Laporan", icon: FileText },
    { to: "/admin/konten", label: "Konten Website", icon: Image },
  ];

  const halamanAktif = navigasiAdmin.find((item) => (
    item.end
      ? location.pathname === item.to
      : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
  ));
  const judulHalaman = location.pathname.startsWith("/admin/pendaftaran/")
    ? "Detail Pendaftaran"
    : location.pathname.startsWith("/admin/santri/")
      ? "Detail Santri"
      : halamanAktif?.label || "Panel Administrator";
  const namaAdmin = akun?.nama_lengkap?.trim() || "Administrator";
  const inisialAdmin = namaAdmin.charAt(0).toUpperCase() || "A";

  async function handleLogout() {
    if (loadingLogout) return;

    setLoadingLogout(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Gagal keluar:", error);
      alert("Gagal keluar. Silakan coba kembali.");
    } finally {
      setLoadingLogout(false);
    }
  }

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-brand-mark">
            <img src="/logo-pondok.png" alt="Logo Ar-Rahman" />
          </span>
          <span className="admin-brand-copy">
            <strong>Ar-Rahman</strong>
            <span>Panel Administrator</span>
          </span>
        </div>

        <nav className="admin-sidebar-menu" aria-label="Navigasi administrator">
          <span className="admin-menu-label">Menu utama</span>
          {navigasiAdmin.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="admin-sidebar-link">
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="admin-logout-button"
          onClick={handleLogout}
          disabled={loadingLogout}
        >
          <LogOut size={18} aria-hidden="true" />
          <span>{loadingLogout ? "Sedang Keluar..." : "Keluar"}</span>
        </button>
      </aside>

      {/* Konten utama */}
      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-title">
            <h1>{judulHalaman}</h1>
            <p>Pondok Tahfidz Ar-Rahman</p>
          </div>
          <div className="admin-account" aria-label={`Akun ${namaAdmin}`}>
            <span className="admin-account-avatar">{inisialAdmin}</span>
            <span className="admin-account-copy">
              <strong>{namaAdmin}</strong>
              <span>Administrator</span>
            </span>
          </div>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default AdminLayout;
