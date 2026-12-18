import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, CircleDollarSign, ReceiptText, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { getAdminStatistics } from "../../services/adminService";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [statistik, setStatistik] = useState({
    totalSantri: 0,
    totalPendaftaran: 0,
    tagihanBelumDibayar: 0,
    transaksiPending: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStatistics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminStatistics();
      setStatistik(data);
    } catch (err) {
      console.error("Gagal mengambil statistik:", err);
      setError(err.message || "Terjadi kesalahan saat memuat ringkasan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  const cards = [
    {
      judul: "Santri Aktif",
      jumlah: statistik.totalSantri,
      keterangan: "Total santri aktif",
      tujuan: "/admin/santri",
      icon: UsersRound,
    },
    {
      judul: "Pendaftaran",
      jumlah: statistik.totalPendaftaran,
      keterangan: "Periksa pendaftaran masuk",
      tujuan: "/admin/pendaftaran",
      icon: ClipboardList,
    },
    {
      judul: "Tagihan Belum Dibayar",
      jumlah: statistik.tagihanBelumDibayar,
      keterangan: "Lihat tagihan santri",
      tujuan: "/admin/tagihan",
      icon: ReceiptText,
    },
    {
      judul: "Transaksi Pending",
      jumlah: statistik.transaksiPending,
      keterangan: "Tinjau pembayaran masuk",
      tujuan: "/admin/transaksi",
      icon: CircleDollarSign,
    },
  ];

  return (
    <div className="dashboard-admin">
      <section className="dashboard-welcome" aria-labelledby="dashboard-welcome-title">
        <div>
          <h1 id="dashboard-welcome-title">Selamat datang, Admin</h1>
          <p>Pantau pendaftaran, data santri, tagihan, dan pembayaran Pondok Tahfidz Ar-Rahman dari satu tempat.</p>
        </div>
        <div className="dashboard-welcome-mark" aria-hidden="true">
          <img src="/logo-pondok.png" alt="" />
        </div>
      </section>

      {loading ? (
        <div className="dashboard-loading" role="status">Memuat ringkasan dashboard…</div>
      ) : error ? (
        <div className="dashboard-error" role="alert">
          <span>Ringkasan belum dapat dimuat. {error}</span>
          <button type="button" onClick={loadStatistics}>Coba lagi</button>
        </div>
      ) : (
        <div className="statistik-grid" aria-label="Ringkasan data administrasi">
          {cards.map(({ judul, jumlah, keterangan, tujuan, icon: Icon }) => (
            <Link className="statistik-card" key={tujuan} to={tujuan}>
              <span className="statistik-card-icon"><Icon size={18} aria-hidden="true" /></span>
              <span className="statistik-card-copy">
                <span className="statistik-card-title">{judul}</span>
                <strong>{jumlah}</strong>
                <span className="statistik-card-note">{keterangan}</span>
              </span>
              <ArrowUpRight className="statistik-card-arrow" size={17} aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}

      <section className="dashboard-info" aria-labelledby="dashboard-info-title">
        <div className="dashboard-info-heading">
          <span className="dashboard-info-icon"><ClipboardList size={18} aria-hidden="true" /></span>
          <div>
            <h2 id="dashboard-info-title">Informasi sistem</h2>
            <p>Semua kebutuhan pengelolaan pondok tersedia melalui menu di samping.</p>
          </div>
        </div>
        <div className="dashboard-quick-links">
          <Link to="/admin/pendaftaran">Pendaftaran <ArrowUpRight size={14} aria-hidden="true" /></Link>
          <Link to="/admin/konten">Konten website <ArrowUpRight size={14} aria-hidden="true" /></Link>
          <Link to="/admin/laporan">Laporan keuangan <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
