import "./DetailSantri.css";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getSantriById,
  updateSantri,
  updateSantriStatus,
} from "../../services/santriService";

function DetailSantri() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [santri, setSantri] = useState(null);
  const [namaSantri, setNamaSantri] = useState("");
  const [program, setProgram] = useState("");
  const [status, setStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [error, setError] = useState("");
  const [editMode, setEditMode] = useState(false);

  // Mengambil detail santri dari database.
  async function loadSantri() {
    try {
      setLoading(true);
      setError("");

      const data = await getSantriById(id);

      setSantri(data);
      setNamaSantri(data.nama_santri || "");
      setProgram(data.program || "");
      setStatus(data.status || "Menunggu Administrasi");
    } catch (err) {
      console.error("Gagal mengambil detail santri:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSantri();
  }, [id]);

  // Menyimpan perubahan informasi santri.
  async function handleSimpan(e) {
    e.preventDefault();

    if (!namaSantri.trim() || !program.trim()) {
      alert("Nama santri dan program wajib diisi.");
      return;
    }

    try {
      setSaving(true);

      await updateSantri(id, {
        nama_santri: namaSantri.trim(),
        program: program.trim(),
      });

      alert("Data santri berhasil diperbarui.");

      setEditMode(false);
      await loadSantri();
    } catch (err) {
      console.error("Gagal memperbarui data:", err);
      alert("Gagal memperbarui data: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  // Memperbarui status santri.
  async function handleSimpanStatus() {
    if (!status) {
      alert("Silakan pilih status santri.");
      return;
    }

    if (status === santri.status) {
      alert("Tidak ada perubahan status.");
      return;
    }

    // Memastikan administrasi telah selesai sebelum aktivasi.
    if (status === "Aktif") {
      const konfirmasi = window.confirm(
        "Pastikan seluruh administrasi santri telah terpenuhi. " +
        "Apakah kamu yakin ingin mengaktifkan santri ini?"
      );

      if (!konfirmasi) {
        setStatus(santri.status);
        return;
      }
    }

    const konfirmasiStatus = window.confirm(
      `Apakah kamu yakin ingin mengubah status santri menjadi "${status}"?`
    );

    if (!konfirmasiStatus) {
      setStatus(santri.status);
      return;
    }

    try {
      setSavingStatus(true);

      await updateSantriStatus(id, status);

      alert("Status santri berhasil diperbarui.");

      await loadSantri();
    } catch (err) {
      console.error("Gagal memperbarui status:", err);
      alert("Gagal memperbarui status: " + err.message);
      setStatus(santri.status);
    } finally {
      setSavingStatus(false);
    }
  }

  // Membatalkan perubahan informasi.
  function handleBatalEdit() {
    setNamaSantri(santri.nama_santri || "");
    setProgram(santri.program || "");
    setEditMode(false);
  }

  // Format tanggal.
  function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    return new Date(tanggal + "T00:00:00").toLocaleDateString(
      "id-ID",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }
    );
  }

  // Menentukan kelas status.
  function getStatusClass(nilaiStatus) {
    switch (nilaiStatus) {
      case "Aktif":
        return "detail-status status-aktif";

      case "Nonaktif":
        return "detail-status status-nonaktif";

      case "Menunggu Administrasi":
        return "detail-status status-menunggu";

      default:
        return "detail-status";
    }
  }

  if (loading) {
    return (
      <div className="detail-santri-page">
        <p>Memuat detail santri...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="detail-santri-page">
        <p>Gagal mengambil data: {error}</p>

        <button
          className="detail-back-button"
          onClick={() => navigate("/admin/santri")}
        >
          Kembali
        </button>
      </div>
    );
  }

  if (!santri) {
    return (
      <div className="detail-santri-page">
        <p>Data santri tidak ditemukan.</p>

        <button
          className="detail-back-button"
          onClick={() => navigate("/admin/santri")}
        >
          Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="detail-santri-page">

      {/* Tombol kembali */}
      <button
        className="detail-back-button"
        onClick={() => navigate("/admin/santri")}
      >
        ← Kembali ke Data Santri
      </button>

      {/* Header halaman */}
      <div className="detail-santri-header">
        <h1>Detail Santri</h1>
        <p>
          Informasi lengkap santri Pondok Tahfidz Ar-Rahman.
        </p>
      </div>

      {!editMode ? (
        <>
          {/* Informasi santri */}
          <div className="detail-santri-card">
            <h3>Informasi Santri</h3>

            <div className="detail-info-list">

              <div className="detail-info-item">
                <span>Nama Santri</span>
                <strong>{santri.nama_santri}</strong>
              </div>

              <div className="detail-info-item">
                <span>Program</span>
                <strong>{santri.program || "-"}</strong>
              </div>

              <div className="detail-info-item">
                <span>Status Santri</span>
                <strong className={getStatusClass(santri.status)}>
                  {santri.status || "-"}
                </strong>
              </div>

              <div className="detail-info-item">
                <span>Tanggal Bergabung</span>
                <strong>
                  {formatTanggal(santri.tanggal_bergabung)}
                </strong>
              </div>

              <div className="detail-info-item">
                <span>ID Santri</span>
                <strong>{santri.id}</strong>
              </div>

            </div>

            <div className="detail-action-buttons">
              <button
                className="detail-button detail-button-primary"
                onClick={() => setEditMode(true)}
              >
                Edit Data Santri
              </button>
            </div>
          </div>

          {/* Pengelolaan status */}
          <div className="detail-santri-card detail-status-card">
            <h3>Pengelolaan Status Santri</h3>

            <p className="detail-status-description">
              Perbarui status santri sesuai kondisi administrasi
              dan keaktifan pembelajaran.
            </p>

            <div className="detail-form-group">
              <label htmlFor="statusSantri">
                Status Santri
              </label>

              <select
                id="statusSantri"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Menunggu Administrasi">
                  Menunggu Administrasi
                </option>

                <option value="Aktif">
                  Aktif
                </option>

                <option value="Nonaktif">
                  Nonaktif
                </option>
              </select>
            </div>

            <div className="detail-action-buttons">
              <button
                className="detail-button detail-button-primary"
                onClick={handleSimpanStatus}
                disabled={savingStatus || status === santri.status}
              >
                {savingStatus
                  ? "Menyimpan..."
                  : "Simpan Status"}
              </button>

              <button
                type="button"
                className="detail-button detail-button-secondary"
                onClick={() => setStatus(santri.status)}
                disabled={savingStatus || status === santri.status}
              >
                Batal
              </button>
            </div>
          </div>
        </>
      ) : (

        /* Form edit informasi santri */
        <form
          className="detail-santri-card detail-edit-form"
          onSubmit={handleSimpan}
        >
          <h3>Edit Informasi Santri</h3>

          <div className="detail-form-group">
            <label htmlFor="namaSantri">Nama Santri</label>

            <input
              id="namaSantri"
              type="text"
              value={namaSantri}
              onChange={(e) => setNamaSantri(e.target.value)}
              required
            />
          </div>

          <div className="detail-form-group">
            <label htmlFor="programSantri">Program</label>

            <select
              id="programSantri"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              required
            >
              <option value="">Pilih program</option>
              <option value="Tahsin">Tahsin</option>
              <option value="Tahfidz">Tahfidz</option>
            </select>
          </div>

          <div className="detail-action-buttons">
            <button
              type="submit"
              className="detail-button detail-button-primary"
              disabled={saving}
            >
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>

            <button
              type="button"
              className="detail-button detail-button-secondary"
              onClick={handleBatalEdit}
              disabled={saving}
            >
              Batal
            </button>
          </div>
        </form>
      )}

    </div>
  );
}

export default DetailSantri;