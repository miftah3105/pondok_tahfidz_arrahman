import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../../config/supabase";
import "./LoginPage.css";

// ==========================================
// ICONS
// ==========================================

const ICONS = {
  wali: "/icons/user-login.png",
  admin: "/icons/account-login.png",
  password: "/icons/eye-password.png",
  security: "/icons/user-lock.png",
};

// ==========================================
// KOMPONEN INPUT PASSWORD
// Diletakkan di luar LoginPage agar input
// tidak kehilangan fokus saat mengetik.
// ==========================================

function PasswordInput({
  id,
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder,
  autoComplete,
}) {
  return (
    <div className="login-field">
      <label htmlFor={id}>{label}</label>

      <div className="login-password-wrapper">
        <input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={8}
          required
        />

        <button
          type="button"
          className="password-toggle"
          onClick={onToggle}
          aria-label={visible ? "Sembunyikan password" : "Lihat password"}
          title={visible ? "Sembunyikan password" : "Lihat password"}
        >
          <img src={ICONS.password} alt="" />
        </button>
      </div>
    </div>
  );
}

// ==========================================
// KOMPONEN PESAN
// ==========================================

function FormMessages({ error, success }) {
  return (
    <>
      {error && (
        <div className="login-message login-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="login-message login-success" role="status">
          {success}
        </div>
      )}
    </>
  );
}

// ==========================================
// TOMBOL UTAMA
// ==========================================

function SubmitButton({ children, loading, loadingText }) {
  return (
    <button type="submit" className="login-submit" disabled={loading}>
      <span>{loading ? loadingText : children}</span>
    </button>
  );
}

// ==========================================
// HALAMAN LOGIN
// ==========================================

function LoginPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedMode = searchParams.get("mode");
  const validModes = ["login", "register", "forgot", "reset"];
  const nextTarget = searchParams.get("next") === "/pendaftaran"
    ? "/pendaftaran"
    : null;

  function buildAuthSearchParams(nextMode) {
    const params = new URLSearchParams();

    if (nextMode !== "login") params.set("mode", nextMode);
    if (nextTarget) params.set("next", nextTarget);

    return params;
  }

  function getAuthRedirectUrl(nextMode = "login") {
    const redirectUrl = new URL("/login", window.location.origin);

    if (nextMode !== "login") {
      redirectUrl.searchParams.set("mode", nextMode);
    }
    if (nextTarget) redirectUrl.searchParams.set("next", nextTarget);

    return redirectUrl.toString();
  }

  // ==========================================
  // STATE
  // ==========================================

  const [mode, setMode] = useState(
    validModes.includes(requestedMode) ? requestedMode : "login",
  );

  const [role, setRole] = useState("wali");

  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // DETEKSI PEMULIHAN PASSWORD
  // ==========================================

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("reset");
        setSearchParams((currentParams) => {
          const params = new URLSearchParams(currentParams);
          params.set("mode", "reset");
          return params;
        });

        setError("");
        setSuccess("");
      }
    });

    return () => subscription.unsubscribe();
  }, [setSearchParams]);

  // ==========================================
  // MENGGANTI MODE HALAMAN
  // ==========================================

  function changeMode(newMode) {
    setMode(newMode);

    setSearchParams(buildAuthSearchParams(newMode));

    setError("");
    setSuccess("");

    setPassword("");
    setKonfirmasiPassword("");

    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  // ==========================================
  // LOGIN
  // ==========================================

  async function handleLogin(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) throw loginError;

      const { data: dataAkun, error: akunError } = await supabase
        .from("akun")
        .select("id, nama_lengkap, email, peran, status_aktif")
        .eq("id", data.user.id)
        .single();

      if (akunError || !dataAkun) {
        throw new Error("Data akun tidak ditemukan. Silakan hubungi admin.");
      }

      if (!dataAkun.status_aktif) {
        throw new Error("Akun Anda tidak aktif. Silakan hubungi admin.");
      }

      if (dataAkun.peran !== role) {
        throw new Error(
          role === "wali"
            ? "Akun ini bukan akun wali santri."
            : "Akun ini bukan akun administrator.",
        );
      }

      if (dataAkun.peran === "admin") {
        navigate("/admin", { replace: true });
      } else if (dataAkun.peran === "wali") {
        navigate(nextTarget ?? "/wali", { replace: true });
      } else {
        throw new Error("Peran akun tidak dikenali.");
      }
    } catch (err) {
      setError(err.message || "Login gagal. Silakan coba kembali.");

      await supabase.auth.signOut();
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // REGISTER
  // ==========================================

  async function handleRegister(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (!nama.trim()) {
        throw new Error("Nama lengkap wajib diisi.");
      }

      if (password.length < 8) {
        throw new Error("Password minimal 8 karakter.");
      }

      if (password !== konfirmasiPassword) {
        throw new Error("Konfirmasi password tidak sesuai.");
      }

      const { data, error: registerError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            nama_lengkap: nama.trim(),
            peran: "wali",
          },
          emailRedirectTo: getAuthRedirectUrl(),
        },
      });

      if (registerError) throw registerError;

      if (data.session) {
        await supabase.auth.signOut();

        setNama("");
        setPassword("");
        setKonfirmasiPassword("");

        setMode("login");
        setSearchParams(buildAuthSearchParams("login"));

        setSuccess("Registrasi berhasil! Silakan masuk menggunakan akun Anda.");
      } else {
        setSuccess(
          "Pendaftaran akun berhasil dikirim. Silakan periksa email untuk melakukan verifikasi sebelum login.",
        );
      }
    } catch (err) {
      setError(err.message || "Registrasi gagal. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // FORGOT PASSWORD
  // ==========================================

  async function handleForgotPassword(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (!email.trim()) {
        throw new Error("Masukkan email akun Anda terlebih dahulu.");
      }

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        {
          redirectTo: getAuthRedirectUrl("reset"),
        },
      );

      if (resetError) throw resetError;

      setSuccess(
        "Tautan pemulihan password telah dikirim. Silakan periksa email Anda.",
      );
    } catch (err) {
      setError(err.message || "Gagal mengirim email pemulihan.");
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // RESET PASSWORD
  // ==========================================

  async function handleResetPassword(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (password.length < 8) {
        throw new Error("Password minimal 8 karakter.");
      }

      if (password !== konfirmasiPassword) {
        throw new Error("Konfirmasi password tidak sesuai.");
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) throw updateError;

      await supabase.auth.signOut();

      setPassword("");
      setKonfirmasiPassword("");

      setMode("login");
      setSearchParams(buildAuthSearchParams("login"));

      setSuccess(
        "Password berhasil diperbarui. Silakan login menggunakan password baru.",
      );
    } catch (err) {
      setError(err.message || "Gagal memperbarui password.");
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // KONTEN HALAMAN
  // ==========================================

  const pageContent = {
    login: {
      badge: "Portal Pondok",
      title: "Selamat datang",
      description: "Silakan masuk ke akun Anda untuk melanjutkan.",
    },

    register: {
      badge: "Pendaftaran Akun",
      title: "Buat akun baru",
      description:
        "Daftarkan akun wali untuk mengakses layanan Pondok Tahfidz Ar-Rahman.",
    },

    forgot: {
      badge: "Pemulihan Akun",
      title: "Lupa password?",
      description:
        "Masukkan email akun Anda. Kami akan mengirimkan tautan untuk mengatur ulang password.",
    },

    reset: {
      badge: "Keamanan Akun",
      title: "Password baru",
      description: "Silakan buat password baru untuk mengamankan akun Anda.",
    },
  };

  // ==========================================
  // TAMPILAN HALAMAN
  // ==========================================

  return (
    <main className="login-page">
      {/* ==================================
          PANEL KIRI
      ================================== */}

      <section className="login-visual">
        <div className="login-visual-overlay"></div>

        <Link to="/" className="login-brand">
          <img
            src="/logo-pondok.png"
            alt="Logo Pondok Tahfidz Ar-Rahman"
            className="login-brand-logo"
          />

          <div>
            <h2>Ar-Rahman</h2>
            <p>PONDOK TAHFIDZ</p>
          </div>
        </Link>

        <div className="login-quote">
          <blockquote>
            “Sebaik-baik kalian adalah yang belajar Al-Qur’an dan
            mengajarkannya.”
          </blockquote>

          <span>HR. Bukhari</span>
        </div>
      </section>

      {/* ==================================
          PANEL KANAN
      ================================== */}

      <section className="login-panel">
        <Link to="/" className="login-back">
          <span className="back-arrow" aria-hidden="true">
            <img src="/icons/arrow-left.png" alt="" className="back-arrow" />
          </span>
          Kembali ke website
        </Link>

        {/* BRAND MOBILE */}

        <Link to="/" className="login-mobile-brand">
          <img src="/logo-pondok.png" alt="Logo Pondok Tahfidz Ar-Rahman" />

          <div>
            <h2>Ar-Rahman</h2>
            <p>PONDOK TAHFIDZ</p>
          </div>
        </Link>

        <div className="login-content">
          <span className="login-badge">{pageContent[mode].badge}</span>

          <h1>{pageContent[mode].title}</h1>

          <p className="login-description">{pageContent[mode].description}</p>

          {/* ==================================
              LOGIN
          ================================== */}

          {mode === "login" && (
            <>
              <div className="login-role-switch">
                <button
                  type="button"
                  className={role === "wali" ? "active" : ""}
                  onClick={() => setRole("wali")}
                >
                  <img src={ICONS.wali} alt="" />
                  <span>Portal wali</span>
                </button>

                <button
                  type="button"
                  className={role === "admin" ? "active" : ""}
                  onClick={() => setRole("admin")}
                >
                  <img src={ICONS.admin} alt="" />
                  <span>Dashboard admin</span>
                </button>
              </div>

              <div className="login-info-box">
                <div className="login-info-icon">
                  <img
                    src={role === "wali" ? ICONS.wali : ICONS.admin}
                    alt=""
                  />
                </div>

                <div>
                  <strong>
                    {role === "wali"
                      ? "Portal wali santri"
                      : "Portal administrator"}
                  </strong>

                  <p>
                    {role === "wali"
                      ? "Masuk untuk mengelola data santri dan pembayaran."
                      : "Masuk untuk mengelola sistem pondok."}
                  </p>
                </div>
              </div>

              <form className="login-form" onSubmit={handleLogin}>
                <div className="login-field">
                  <label htmlFor="login-email">Email</label>

                  <input
                    id="login-email"
                    type="email"
                    placeholder="Masukkan email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>

                <PasswordInput
                  id="login-password"
                  label="Kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  visible={showPassword}
                  onToggle={() => setShowPassword(!showPassword)}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                />

                <div className="login-forgot">
                  <button type="button" onClick={() => changeMode("forgot")}>
                    Lupa password?
                  </button>
                </div>

                <FormMessages error={error} success={success} />

                <SubmitButton loading={loading} loadingText="Memproses...">
                  Masuk
                </SubmitButton>
              </form>

              <p className="login-register">
                Belum memiliki akun?{" "}
                <button type="button" onClick={() => changeMode("register")}>
                  Daftar sekarang
                </button>
              </p>
            </>
          )}

          {/* ==================================
              REGISTER
          ================================== */}

          {mode === "register" && (
            <form className="login-form" onSubmit={handleRegister}>
              <div className="login-field">
                <label htmlFor="register-name">Nama lengkap</label>

                <input
                  id="register-name"
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="login-field">
                <label htmlFor="register-email">Email</label>

                <input
                  id="register-email"
                  type="email"
                  placeholder="Masukkan email aktif"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <PasswordInput
                id="register-password"
                label="Kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                visible={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
              />

              <PasswordInput
                id="register-confirm"
                label="Konfirmasi kata sandi"
                value={konfirmasiPassword}
                onChange={(e) => setKonfirmasiPassword(e.target.value)}
                visible={showConfirmPassword}
                onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                placeholder="Ulangi kata sandi"
                autoComplete="new-password"
              />

              <FormMessages error={error} success={success} />

              <SubmitButton loading={loading} loadingText="Membuat akun...">
                Buat akun
              </SubmitButton>

              <p className="login-register">
                Sudah memiliki akun?{" "}
                <button type="button" onClick={() => changeMode("login")}>
                  Masuk sekarang
                </button>
              </p>
            </form>
          )}

          {/* ==================================
              FORGOT PASSWORD
          ================================== */}

          {mode === "forgot" && (
            <form className="login-form" onSubmit={handleForgotPassword}>
              <div className="login-field">
                <label htmlFor="forgot-email">Email akun</label>

                <input
                  id="forgot-email"
                  type="email"
                  placeholder="Masukkan email terdaftar"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <FormMessages error={error} success={success} />

              <SubmitButton loading={loading} loadingText="Mengirim...">
                Kirim tautan pemulihan
              </SubmitButton>

              <p className="login-register">
                Ingat password Anda?{" "}
                <button type="button" onClick={() => changeMode("login")}>
                  Kembali login
                </button>
              </p>
            </form>
          )}

          {/* ==================================
              RESET PASSWORD
          ================================== */}

          {mode === "reset" && (
            <form className="login-form" onSubmit={handleResetPassword}>
              <PasswordInput
                id="new-password"
                label="Password baru"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                visible={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
                placeholder="Masukkan password baru"
                autoComplete="new-password"
              />

              <PasswordInput
                id="confirm-new-password"
                label="Konfirmasi password baru"
                value={konfirmasiPassword}
                onChange={(e) => setKonfirmasiPassword(e.target.value)}
                visible={showConfirmPassword}
                onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                placeholder="Ulangi password baru"
                autoComplete="new-password"
              />

              <FormMessages error={error} success={success} />

              <SubmitButton loading={loading} loadingText="Memperbarui...">
                Simpan password baru
              </SubmitButton>
            </form>
          )}

          {/* ==================================
              SECURITY
          ================================== */}

          <div className="login-security">
            <img src={ICONS.security} alt="" />

            <p>Informasi akun Anda dilindungi oleh sistem autentikasi.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
