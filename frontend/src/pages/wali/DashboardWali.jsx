import { useCallback, useEffect, useState } from "react";
import { ArrowRight, FileText, UserRoundPlus, UsersRound, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

import {
  ambilDataWali,
  ambilDataSantriWali,
  ambilTagihanWali,
} from "../../services/waliSantriService";

import "./DashboardWali.css";

function DashboardWali() {
  const { akun, user } = useAuth();
  const namaWali =
    user?.user_metadata?.nama_lengkap?.trim() ||
    akun?.nama_lengkap?.trim() ||
    "Wali Santri";

  const [wali, setWali] = useState(null);
  const [santri, setSantri] = useState([]);
  const [tagihan, setTagihan] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // MEMUAT DATA DASHBOARD
  // ==========================================

  const muatDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const dataWali = await ambilDataWali();

      setWali(dataWali);

      const [dataSantri, dataTagihan] = await Promise.all([
        ambilDataSantriWali(dataWali.id),
        ambilTagihanWali(dataWali.id),
      ]);

      setSantri(dataSantri);
      setTagihan(dataTagihan);
    } catch (err) {
      console.error("Gagal memuat dashboard wali:", err);

      setError(
        err.message ||
          "Terjadi kesalahan saat mengambil data dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muatDashboard();
  }, [muatDashboard]);

  // ==========================================
  // FORMAT RUPIAH
  // ==========================================

  function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(angka || 0));
  }

  // ==========================================
  // FORMAT TANGGAL
  // ==========================================

  function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    const hasil = new Date(tanggal);

    if (Number.isNaN(hasil.getTime())) return "-";

    return hasil.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  // ==========================================
  // TAGIHAN BELUM LUNAS
  // ==========================================

  const tagihanBelumLunas = tagihan.filter(
    (item) =>
      String(item.status || "").toLowerCase() !== "lunas"
  );

  const totalTagihan = tagihanBelumLunas.reduce(
    (total, item) => total + Number(item.jumlah || 0),
    0
  );

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="wali-loading">
        <div className="loading-spinner"></div>

        <p>Memuat dashboard...</p>
        <span>Mohon tunggu sebentar.</span>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <div className="wali-error">
        <div className="error-icon">!</div>

        <h3>Dashboard Belum Dapat Dimuat</h3>

        <p>{error}</p>

        <div className="error-information">
          Pastikan akun Anda sudah terdaftar dengan benar
          dan profil wali telah tersedia.
        </div>

        <button
          type="button"
          className="retry-dashboard-button"
          onClick={muatDashboard}
        >
          Coba Muat Kembali
        </button>
      </div>
    );
  }

  // ==========================================
  // DASHBOARD
  // ==========================================

  return (
    <div className="dashboard-wali">

      {/* SAPAAN */}
      <div className="dashboard-welcome">
        <div>
          <span>SELAMAT DATANG</span>

          <h1>
            Assalamu'alaikum,{" "}
            {namaWali}!
          </h1>

          <p>
            Selamat datang di Portal Wali Santri Pondok Tahfidz
            Ar-Rahman. Pantau informasi santri dan administrasi
            melalui halaman ini.
          </p>

          <Link to="/wali/pendaftaran" className="dashboard-register-link">
            <UserRoundPlus size={17} aria-hidden="true" />
            Daftarkan calon santri
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="welcome-decoration">﷽</div>
      </div>

      {/* RINGKASAN */}
      <div className="dashboard-summary">

        <div className="summary-card">
          <div className="summary-icon" aria-hidden="true">
            <UsersRound size={21} />
          </div>

          <div>
            <p>Total Santri</p>
            <h2>{santri.length}</h2>
            <span>Santri terdaftar</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon" aria-hidden="true">
            <FileText size={21} />
          </div>

          <div>
            <p>Tagihan Belum Lunas</p>
            <h2>{tagihanBelumLunas.length}</h2>
            <span>Perlu diperhatikan</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon" aria-hidden="true">
            <Wallet size={21} />
          </div>

          <div>
            <p>Total Belum Dibayar</p>
            <h2>{formatRupiah(totalTagihan)}</h2>
            <span>Akumulasi tagihan</span>
          </div>
        </div>

      </div>

      {/* DATA SANTRI */}
      <div className="dashboard-section">

        <div className="section-heading">
          <div>
            <h2>Data Santri</h2>
            <p>
              Informasi santri yang terdaftar pada akun Anda.
            </p>
          </div>
        </div>

        {santri.length === 0 ? (
          <div className="dashboard-empty">
            <h3>Belum Ada Data Santri</h3>

            <p>
              Anda belum mendaftarkan santri.
              Silakan lengkapi proses pendaftaran terlebih dahulu.
            </p>
            <Link to="/wali/pendaftaran" className="dashboard-empty-link">
              Mulai pendaftaran <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">

              <thead>
                <tr>
                  <th>No.</th>
                  <th>Nama Santri</th>
                  <th>Program</th>
                  <th>Status</th>
                  <th>Tanggal Bergabung</th>
                </tr>
              </thead>

              <tbody>
                {santri.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>

                    <td>{item.nama_santri}</td>

                    <td>{item.program || "-"}</td>

                    <td>
                      <span
                        className={`wali-status ${
                          item.status === "Aktif"
                            ? "status-aktif"
                            : item.status === "Nonaktif"
                            ? "status-nonaktif"
                            : "status-menunggu"
                        }`}
                      >
                        {item.status || "Belum ditentukan"}
                      </span>
                    </td>

                    <td>
                      {formatTanggal(item.tanggal_bergabung)}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>

      {/* TAGIHAN TERBARU */}
      <div className="dashboard-section">

        <div className="section-heading">
          <div>
            <h2>Tagihan Terbaru</h2>
            <p>
              Informasi tagihan administrasi santri.
            </p>
          </div>
        </div>

        {tagihan.length === 0 ? (
          <div className="dashboard-empty">
            <h3>Belum Ada Tagihan</h3>

            <p>
              Informasi tagihan akan ditampilkan di sini
              setelah tersedia.
            </p>
          </div>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">

              <thead>
                <tr>
                  <th>Nama Santri</th>
                  <th>Jenis Tagihan</th>
                  <th>Periode</th>
                  <th>Jumlah</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {tagihan.slice(0, 5).map((item) => (
                  <tr key={item.id}>

                    <td>
                      {item.santri?.nama_santri || "-"}
                    </td>

                    <td>{item.jenis_tagihan || "-"}</td>

                    <td>{item.periode || "-"}</td>

                    <td>{formatRupiah(item.jumlah)}</td>

                    <td>
                      <span className="wali-status status-tagihan">
                        {item.status || "Belum ditentukan"}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>

    </div>
  );
}

export default DashboardWali;
