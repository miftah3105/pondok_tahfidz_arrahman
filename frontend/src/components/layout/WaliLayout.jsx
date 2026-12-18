import { useEffect, useRef, useState } from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  CircleUserRound,
  Camera,
  ChevronDown,
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  UsersRound,
} from "lucide-react";

import { supabase } from "../../config/supabase";
import { useAuth } from "../../contexts/AuthContext";
import { uploadFotoProfilWali } from "../../services/waliSantriService";

import "./WaliLayout.css";

function WaliLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { akun, user } = useAuth();

  const [loadingLogout, setLoadingLogout] = useState(false);
  const [menuProfilTerbuka, setMenuProfilTerbuka] = useState(false);
  const [fotoProfil, setFotoProfil] = useState(user?.user_metadata?.avatar_url || "");
  const [mengunggahFoto, setMengunggahFoto] = useState(false);
  const [pesanFoto, setPesanFoto] = useState("");
  const menuProfilRef = useRef(null);
  const tombolProfilRef = useRef(null);
  const inputFotoRef = useRef(null);

  useEffect(() => {
    setFotoProfil(user?.user_metadata?.avatar_url || "");
  }, [user?.user_metadata?.avatar_url]);

  useEffect(() => {
    if (!menuProfilTerbuka) return undefined;

    function tutupSaatKlikLuar(event) {
      if (!menuProfilRef.current?.contains(event.target)) {
        setMenuProfilTerbuka(false);
      }
    }

    function tutupDenganEscape(event) {
      if (event.key === "Escape") {
        setMenuProfilTerbuka(false);
        tombolProfilRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", tutupSaatKlikLuar);
    document.addEventListener("keydown", tutupDenganEscape);
    return () => {
      document.removeEventListener("pointerdown", tutupSaatKlikLuar);
      document.removeEventListener("keydown", tutupDenganEscape);
    };
  }, [menuProfilTerbuka]);

  // ==========================================
  // LOGOUT
  // ==========================================

  async function handleLogout() {
    if (loadingLogout) return;

    const konfirmasi = window.confirm(
      "Apakah Anda yakin ingin keluar dari akun?"
    );

    if (!konfirmasi) return;

    setLoadingLogout(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      navigate("/login", {
        replace: true,
      });

    } catch (error) {
      console.error("Gagal logout:", error);

      alert(
        "Gagal keluar dari akun. Silakan coba kembali."
      );

    } finally {
      setLoadingLogout(false);
    }
  }

  // ==========================================
  // INISIAL NAMA WALI
  // ==========================================

  const namaWali =
    user?.user_metadata?.nama_lengkap?.trim() ||
    akun?.nama_lengkap?.trim() ||
    "Wali Santri";

  const inisialWali = namaWali.trim().charAt(0).toUpperCase() || "W";

  async function handlePilihFoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setMengunggahFoto(true);
    setPesanFoto("");

    try {
      const alamatFoto = await uploadFotoProfilWali(file, user?.id, fotoProfil);
      setFotoProfil(alamatFoto);
      setPesanFoto("Foto profil berhasil diperbarui.");
    } catch (error) {
      console.error("Gagal memperbarui foto profil wali:", error);
      setPesanFoto(error.message || "Foto belum berhasil diunggah. Silakan coba lagi.");
    } finally {
      setMengunggahFoto(false);
    }
  }

  const navigasiWali = [
    { to: "/wali", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/wali/santri", label: "Data Santri", icon: UsersRound },
    { to: "/wali/pendaftaran", label: "Pendaftaran", icon: ClipboardList },
    { to: "/wali/tagihan", label: "Tagihan", icon: ReceiptText },
    { to: "/wali/pembayaran", label: "Riwayat Pembayaran", icon: History },
    { to: "/wali/profil", label: "Profil Saya", icon: CircleUserRound },
  ];

  const halamanAktif = navigasiWali.find(
    (item) => item.to === location.pathname,
  );
  const judulHalaman = halamanAktif?.label === "Dashboard"
    ? "Dashboard Santri"
    : halamanAktif?.label || "Portal Wali Santri";

  // ==========================================
  // LAYOUT
  // ==========================================

  return (
    <div className="wali-layout">

      {/* SIDEBAR */}
      <aside className="wali-sidebar">

        {/* BRAND */}
        <div className="wali-sidebar-brand">
          <span className="wali-brand-mark">
            <img src="/logo-pondok.png" alt="Logo Ar-Rahman" />
          </span>
          <span className="wali-brand-copy">
            <strong>Ar-Rahman</strong>
            <span>Portal Wali Santri</span>
          </span>
        </div>

        {/* NAVIGASI */}
        <nav
          className="wali-sidebar-menu"
          aria-label="Navigasi Dashboard Santri"
        >
          <span className="wali-menu-label">Menu utama</span>
          {navigasiWali.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className="wali-sidebar-link"
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* LOGOUT */}
        <button
          type="button"
          className="wali-logout-button"
          onClick={handleLogout}
          disabled={loadingLogout}
        >
          <LogOut size={18} aria-hidden="true" />
          <span>{loadingLogout ? "Sedang Keluar..." : "Keluar"}</span>
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="wali-main">

        {/* HEADER */}
        <header className="wali-header">
          <div>
            <h1>{judulHalaman}</h1>
            <p>Pondok Tahfidz Ar-Rahman</p>
          </div>

          <div className="wali-profile-menu" ref={menuProfilRef}>
            <button
              ref={tombolProfilRef}
              type="button"
              className="wali-profile-trigger"
              aria-label={`Menu profil ${namaWali}`}
              aria-expanded={menuProfilTerbuka}
              onClick={() => {
                setMenuProfilTerbuka((terbuka) => !terbuka);
                setPesanFoto("");
              }}
            >
              <span className="wali-profile-trigger-avatar">
                {fotoProfil ? <img src={fotoProfil} alt="" /> : inisialWali}
              </span>
              <span className="wali-profile-trigger-copy">
                <strong>{namaWali}</strong>
                <span>Wali santri</span>
              </span>
              <ChevronDown size={17} aria-hidden="true" />
            </button>

            {menuProfilTerbuka && (
              <div className="wali-profile-dropdown" aria-label="Menu profil wali">
                <div className="wali-profile-dropdown-heading">
                  <span className="wali-profile-dropdown-avatar">
                    {fotoProfil ? <img src={fotoProfil} alt="" /> : inisialWali}
                  </span>
                  <span>
                    <strong>{namaWali}</strong>
                    <small>{akun?.email || user?.email || "Wali santri"}</small>
                  </span>
                </div>

                <input
                  ref={inputFotoRef}
                  className="wali-profile-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Pilih foto profil"
                  onChange={handlePilihFoto}
                />
                <button
                  type="button"
                  className="wali-profile-photo-action"
                  onClick={() => inputFotoRef.current?.click()}
                  disabled={mengunggahFoto}
                >
                  <Camera size={17} aria-hidden="true" />
                  {mengunggahFoto ? "Mengunggah foto..." : fotoProfil ? "Ganti foto profil" : "Tambah foto profil"}
                </button>
                <small className="wali-profile-photo-hint">JPG, PNG, atau WEBP · Maks. 5 MB</small>

                {pesanFoto && (
                  <p className={`wali-profile-photo-message${pesanFoto.includes("berhasil") ? " is-success" : ""}`} role="status">
                    {pesanFoto}
                  </p>
                )}

                <NavLink
                  to="/wali/profil"
                  className="wali-profile-dropdown-link"
                  onClick={() => setMenuProfilTerbuka(false)}
                >
                  <CircleUserRound size={17} aria-hidden="true" />
                  Profil Saya
                </NavLink>
              </div>
            )}
          </div>
        </header>

        {/* HALAMAN */}
        <section className="wali-content">
          <Outlet />
        </section>

      </main>

    </div>
  );
}

export default WaliLayout;
