import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  getPendaftaranById,
  terimaPendaftaran,
  tolakPendaftaran,
} from "../../services/pendaftaranService";

import "./DetailPendaftaran.css";

function DetailPendaftaran() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [catatanAdmin, setCatatanAdmin] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Mengambil detail pendaftaran.
  async function loadDetail() {
    try {
      setLoading(true);
      setError("");

      const result = await getPendaftaranById(id);

      setData(result);
      setCatatanAdmin(result.catatan_admin || "");
    } catch (err) {
      setError(err.message || "Gagal mengambil data pendaftaran.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [id]);

  // Memproses penerimaan calon santri.
  async function handleTerima() {
    const konfirmasi = window.confirm(
      "Terima calon santri ini? Sistem akan membuat data santri dan tagihan pendaftaran Rp100.000."
    );

    if (!konfirmasi) return;

    try {
      setProcessing(true);
      setError("");
      setMessage("");

      const hasil = await terimaPendaftaran(id, catatanAdmin);

      setMessage(
        hasil.message || "Pendaftaran berhasil diterima."
      );

      await loadDetail();
    } catch (err) {
      setError(err.message || "Gagal menerima pendaftaran.");
    } finally {
      setProcessing(false);
    }
  }

  // Memproses penolakan calon santri.
  async function handleTolak() {
    const konfirmasi = window.confirm(
      "Apakah kamu yakin ingin menolak pendaftaran calon santri ini?"
    );

    if (!konfirmasi) return;

    try {
      setProcessing(true);
      setError("");
      setMessage("");

      const hasil = await tolakPendaftaran(id, catatanAdmin);

      setMessage(
        hasil.message || "Pendaftaran berhasil ditolak."
      );

      await loadDetail();
    } catch (err) {
      setError(err.message || "Gagal menolak pendaftaran.");
    } finally {
      setProcessing(false);
    }
  }

  // Memformat tanggal.
  function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <div className="detail-pendaftaran-loading">
        Memuat detail pendaftaran...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="detail-pendaftaran-container">
        <div className="detail-pendaftaran-alert error">
          {error || "Data pendaftaran tidak ditemukan."}
        </div>

        <button
          className="btn-kembali"
          onClick={() => navigate("/admin/pendaftaran")}
        >
          ← Kembali
        </button>
      </div>
    );
  }

  const fields = [
    ["Nama Santri", data.nama_santri],
    ["Jenis Kelamin", data.jenis_kelamin],
    ["Tempat Lahir", data.tempat_lahir],
    ["Tanggal Lahir", formatTanggal(data.tanggal_lahir)],
    ["Sekolah", data.sekolah],
    ["Alamat", data.alamat],
    ["Program", data.program],
    ["Nama Wali", data.nama_wali],
    ["Hubungan Wali", data.hubungan_wali],
    ["Nomor HP Wali", data.no_hp_wali],
    ["Email Wali", data.email_wali],
    ["Tanggal Pendaftaran", formatTanggal(data.didaftarkan_pada)],
  ];

  return (
    <div className="detail-pendaftaran-container">

      {/* Header */}
      <div className="detail-pendaftaran-header">
        <div>
          <button
            className="btn-kembali"
            onClick={() => navigate("/admin/pendaftaran")}
            disabled={processing}
          >
            ← Kembali
          </button>

          <h1>Detail Pendaftaran Santri</h1>
          <p>Periksa informasi calon santri sebelum mengambil keputusan.</p>
        </div>

        <span
          className={`pendaftaran-status status-${data.status
            ?.toLowerCase()
            .replace(/\s+/g, "-")}`}
        >
          {data.status}
        </span>
      </div>

      {/* Notifikasi */}
      {message && (
        <div className="detail-pendaftaran-alert success">
          {message}
        </div>
      )}

      {error && (
        <div className="detail-pendaftaran-alert error">
          {error}
        </div>
      )}

      {/* Informasi */}
      <section className="detail-pendaftaran-card">
        <h2>Informasi Calon Santri dan Wali</h2>

        <div className="detail-pendaftaran-grid">
          {fields.map(([label, value]) => (
            <div className="detail-pendaftaran-field" key={label}>
              <span>{label}</span>
              <strong>{value || "-"}</strong>
            </div>
          ))}
        </div>
      </section>

      {/* Catatan Admin */}
      <section className="detail-pendaftaran-card">
        <h2>Catatan Admin</h2>

        <p className="detail-pendaftaran-description">
          Tambahkan catatan atau alasan terkait keputusan pendaftaran.
        </p>

        <textarea
          value={catatanAdmin}
          onChange={(e) => setCatatanAdmin(e.target.value)}
          placeholder="Tuliskan catatan admin..."
          rows="4"
          disabled={processing || data.status !== "Menunggu"}
        />
      </section>

      {/* Aksi Admin */}
      {data.status === "Menunggu" ? (
        <section className="detail-pendaftaran-actions">
          <button
            className="btn-terima"
            onClick={handleTerima}
            disabled={processing}
          >
            {processing ? "Memproses..." : "✓ Terima Pendaftaran"}
          </button>

          <button
            className="btn-tolak"
            onClick={handleTolak}
            disabled={processing}
          >
            {processing ? "Memproses..." : "✕ Tolak Pendaftaran"}
          </button>
        </section>
      ) : (
        <div className="detail-pendaftaran-info">
          Pendaftaran ini sudah diproses dengan status{" "}
          <strong>{data.status}</strong>.
        </div>
      )}
    </div>
  );
}

export default DetailPendaftaran;