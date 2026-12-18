import { useEffect, useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ArrowRight,
  BookOpen,
  MapPin,
  Phone,
  Camera,
} from "lucide-react";
import "./PublicLayout.css";

const navigationMenus = [
  { name: "Beranda", path: "/" },
  { name: "Profil", path: "/profil" },
  { name: "Program", path: "/program" },
  { name: "Kegiatan", path: "/kegiatan" },
  { name: "Galeri", path: "/galeri" },
  { name: "Kontak", path: "/kontak" },
];

function PublicLayout() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const detailProgram = new URLSearchParams(location.search).get("detail");
    const menujuDetailProgram =
      location.pathname === "/program" && Boolean(detailProgram);

    if (location.state?.preserveScroll || menujuDetailProgram) return;

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.key, location.pathname, location.search, location.state]);

  const tutupMenu = () => {
    setMenuTerbuka(false);
  };

  return (
    <div className="public-layout">
      {/* HEADER */}
      <header className="public-header">
        <div className="public-header-container">
          {/* LOGO */}
          <Link to="/" className="public-brand" onClick={tutupMenu}>
            <div className="public-brand-icon">
              <img src="/logo-pondok.png" alt="Logo Pondok Tahfidz Ar-Rahman" />
            </div>

            <div className="public-brand-text">
              <strong>Ar-Rahman</strong>
              <span>PONDOK TAHFIDZ</span>
            </div>
          </Link>

          {/* NAVIGASI DESKTOP */}
          <nav className="public-navigation">
            {navigationMenus.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  isActive ? "public-nav-link active" : "public-nav-link"
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* TOMBOL DESKTOP */}
          <div className="public-header-actions">
            <Link to="/login" className="public-login-button">
              Masuk
            </Link>

            <Link to="/login" className="public-register-button">
              Daftar sekarang
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* TOMBOL MOBILE */}
          <button
            type="button"
            className="public-menu-button"
            onClick={() => setMenuTerbuka(!menuTerbuka)}
            aria-label="Buka menu navigasi"
          >
            {menuTerbuka ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>

        {/* NAVIGASI MOBILE */}
        {menuTerbuka && (
          <div className="public-mobile-menu">
            {navigationMenus.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={tutupMenu}
                className={({ isActive }) =>
                  isActive ? "public-mobile-link active" : "public-mobile-link"
                }
              >
                {item.name}
              </NavLink>
            ))}

            <Link
              to="/login"
              className="public-mobile-login"
              onClick={tutupMenu}
            >
              Masuk
            </Link>

            <Link
              to="/login"
              className="public-mobile-register"
              onClick={tutupMenu}
            >
              Daftar sekarang <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </header>

      {/* KONTEN HALAMAN */}
      <main className="public-main">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="public-footer">
        <div className="public-footer-container">
          <div className="public-footer-content">
            {/* IDENTITAS PONDOK */}
            <div className="footer-about">
              <Link to="/" className="footer-brand">
                <div className="footer-brand-icon">
                  <img
                    src="/logo-pondok.png"
                    alt="Logo Pondok Tahfidz Ar-Rahman"
                  />
                </div>

                <div className="footer-brand-text">
                  <strong>Ar-Rahman</strong>
                  <span>PONDOK TAHFIDZ</span>
                </div>
              </Link>

              <p>
                Membentuk generasi Qur’ani yang mencintai proses, menjaga adab,
                dan memberi manfaat bagi umat.
              </p>
            </div>

            {/* JELAJAHI */}
            <div className="footer-navigation">
              <h3>Jelajahi</h3>

              <ul>
                {navigationMenus.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path}>{item.name}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* HUBUNGI KAMI */}
            <div className="footer-contact">
              <h3>Hubungi Kami</h3>

              <a
                href="https://www.google.com/maps/search/?api=1&query=Jl.+Danau+Singkarak+No.+3+Ampang+Padang"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-link"
              >
                <MapPin size={18} />
                <span>Jl. Danau Singkarak No. 3, Ampang, Padang</span>
              </a>

              <a
                href="https://wa.me/6282285252082"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-link"
              >
                <Phone size={18} />
                <span>0822 8525 2082</span>
              </a>

              <a
                href="https://wa.me/6282371729778"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-link"
              >
                <Phone size={18} />
                <span>0823 7172 9778</span>
              </a>

              <a
                href="https://www.instagram.com/tahfidzquran_arrahman/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-link"
              >
                <Camera size={18} />
                <span>@tahfidzquran_arrahman</span>
              </a>
            </div>

            {/* PETA LOKASI */}
            <div className="footer-map">
              <h3>Lokasi Kami</h3>

              <div className="footer-map-frame">
                <iframe
                  title="Peta Lokasi Pondok Tahfidz Ar-Rahman"
                  src="https://www.google.com/maps?q=Pondok%20Tahfidz%20Ar-Rahman%20Ampang%20Padang&output=embed"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <a
                className="footer-map-link"
                href="https://www.google.com/maps/search/?api=1&query=Pondok+Tahfidz+Ar-Rahman+Ampang+Padang"
                target="_blank"
                rel="noreferrer"
              ></a>
            </div>
          </div>

          {/* FOOTER BOTTOM */}
          <div className="public-footer-bottom">
            <p>© 2026 Pondok Tahfidz Ar-Rahman.</p>
            <p>Dengan Al-Qur’an, kita tumbuh bersama.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
