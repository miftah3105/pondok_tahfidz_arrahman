import { useEffect, useState } from "react";

import {
  getAllKonten,
  tambahKonten,
  updateKonten,
  hapusKonten,
  uploadGambarKonten,
} from "../../services/kontenService";

import "./KontenPage.css";

// ==========================================
// FORM AWAL
// ==========================================
const formAwal = {
  judul: "",
  jenis_konten: "Profil",
  isi_konten: "",
  alamat_gambar: "",
  status_publikasi: false,
};

// ==========================================
// HALAMAN KELOLA KONTEN
// ==========================================
function KontenPage() {
  const [konten, setKonten] = useState([]);

  const [form, setForm] = useState(formAwal);
  const [editId, setEditId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterJenis, setFilterJenis] = useState("Semua");

  const [formTerbuka, setFormTerbuka] = useState(false);

  // State upload gambar
  const [fileGambar, setFileGambar] = useState(null);
  const [previewGambar, setPreviewGambar] = useState("");

  // ==========================================
  // MENGAMBIL DATA KONTEN
  // ==========================================
  async function loadKonten() {
    try {
      setLoading(true);
      setError("");

      const data = await getAllKonten();

      setKonten(data || []);
    } catch (err) {
      console.error("Gagal mengambil konten:", err);

      setError(
        err.message || "Gagal mengambil data konten."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadKonten();
  }, []);

  // ==========================================
  // MEMBERSIHKAN PREVIEW GAMBAR
  // ==========================================
  function bersihkanPreviewGambar() {
    if (previewGambar.startsWith("blob:")) {
      URL.revokeObjectURL(previewGambar);
    }
  }

  // ==========================================
  // RESET FORM
  // ==========================================
  function resetForm() {
    bersihkanPreviewGambar();

    setForm(formAwal);
    setEditId(null);

    setFileGambar(null);
    setPreviewGambar("");

    setFormTerbuka(false);
    setError("");
  }

  // ==========================================
  // MENGUBAH INPUT FORM
  // ==========================================
  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  // ==========================================
  // MEMILIH GAMBAR
  // ==========================================
  function handlePilihGambar(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    const formatDiizinkan = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!formatDiizinkan.includes(file.type)) {
      setError("Format gambar harus JPG, PNG, atau WEBP.");

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");

      e.target.value = "";
      return;
    }

    bersihkanPreviewGambar();

    const previewBaru = URL.createObjectURL(file);

    setError("");
    setFileGambar(file);
    setPreviewGambar(previewBaru);

    // Mengosongkan URL lama karena menggunakan file baru
    setForm((prev) => ({
      ...prev,
      alamat_gambar: "",
    }));
  }

  // ==========================================
  // MEMBUKA FORM TAMBAH
  // ==========================================
  function bukaFormTambah() {
    resetForm();

    setFormTerbuka(true);
  }

  // ==========================================
  // MEMBUKA FORM EDIT
  // ==========================================
  function bukaFormEdit(item) {
    bersihkanPreviewGambar();

    setForm({
      judul: item.judul || "",
      jenis_konten: item.jenis_konten || "Profil",
      isi_konten: item.isi_konten || "",
      alamat_gambar: item.alamat_gambar || "",
      status_publikasi: Boolean(item.status_publikasi),
    });

    setFileGambar(null);
    setPreviewGambar(item.alamat_gambar || "");

    setEditId(item.id);
    setFormTerbuka(true);

    setError("");
  }

  // ==========================================
  // MENYIMPAN KONTEN
  // ==========================================
  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    // Validasi judul
    if (!form.judul.trim()) {
      setError("Judul konten wajib diisi.");
      return;
    }

    // Validasi isi
    if (!form.isi_konten.trim()) {
      setError("Isi konten wajib diisi.");
      return;
    }

    try {
      setMenyimpan(true);

      let alamatGambar = form.alamat_gambar;

      // Upload gambar jika ada file baru
      if (fileGambar) {
        alamatGambar = await uploadGambarKonten(fileGambar);
      }

      // Data yang akan disimpan
      const dataKonten = {
        ...form,
        judul: form.judul.trim(),
        isi_konten: form.isi_konten.trim(),
        alamat_gambar: alamatGambar || null,
      };

      // Jika sedang mengedit
      if (editId) {
        await updateKonten(editId, dataKonten);

        alert("Konten berhasil diperbarui.");
      }

      // Jika menambahkan konten baru
      else {
        await tambahKonten(dataKonten);

        alert("Konten berhasil ditambahkan.");
      }

      resetForm();

      await loadKonten();
    } catch (err) {
      console.error("Gagal menyimpan konten:", err);

      setError(
        err.message || "Terjadi kesalahan saat menyimpan konten."
      );
    } finally {
      setMenyimpan(false);
    }
  }

  // ==========================================
  // MENGHAPUS KONTEN
  // ==========================================
  async function handleHapus(item) {
    const konfirmasi = window.confirm(
      `Apakah kamu yakin ingin menghapus konten "${item.judul}"?`
    );

    if (!konfirmasi) return;

    try {
      setError("");

      await hapusKonten(item.id);

      alert("Konten berhasil dihapus.");

      await loadKonten();
    } catch (err) {
      console.error("Gagal menghapus konten:", err);

      setError(
        err.message || "Gagal menghapus konten."
      );
    }
  }

  // ==========================================
  // FILTER DAN PENCARIAN
  // ==========================================
  const kontenTersaring = konten.filter((item) => {
    const cocokJudul = (item.judul || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const cocokJenis =
      filterJenis === "Semua" ||
      item.jenis_konten === filterJenis;

    return cocokJudul && cocokJenis;
  });

  // ==========================================
  // RENDER HALAMAN
  // ==========================================
  return (
    <div className="konten-page">

      {/* ==================================
          HEADER
      ================================== */}
      <div className="konten-page-header">
        <div>
          <h1>Kelola Konten</h1>

          <p>
            Kelola profil, program, kegiatan, dan galeri pondok.
          </p>
        </div>

        <button
          type="button"
          className="konten-add-button"
          onClick={bukaFormTambah}
        >
          + Tambah Konten
        </button>
      </div>

      {/* ==================================
          RINGKASAN KONTEN
      ================================== */}
      <div className="konten-summary">

        <div className="konten-summary-card">
          <span>Total Konten</span>
          <h2>{konten.length}</h2>
        </div>

        <div className="konten-summary-card">
          <span>Dipublikasikan</span>

          <h2>
            {konten.filter(
              (item) => item.status_publikasi
            ).length}
          </h2>
        </div>

        <div className="konten-summary-card">
          <span>Draft</span>

          <h2>
            {konten.filter(
              (item) => !item.status_publikasi
            ).length}
          </h2>
        </div>

      </div>

      {/* ==================================
          FORM TAMBAH DAN EDIT
      ================================== */}
      {formTerbuka && (
        <div className="konten-form-card">

          <div className="konten-form-header">
            <h2>
              {editId
                ? "Edit Konten"
                : "Tambah Konten Baru"}
            </h2>

            <button
              type="button"
              className="konten-close-button"
              onClick={resetForm}
              disabled={menyimpan}
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            {/* Judul */}
            <div className="konten-form-group">
              <label>Judul Konten *</label>

              <input
                type="text"
                name="judul"
                value={form.judul}
                onChange={handleChange}
                placeholder="Masukkan judul konten"
                required
              />
            </div>

            {/* Jenis Konten */}
            <div className="konten-form-group">
              <label>Jenis Konten *</label>

              <select
                name="jenis_konten"
                value={form.jenis_konten}
                onChange={handleChange}
                required
              >
                <option value="Profil">Profil</option>
                <option value="Program">Program</option>
                <option value="Kegiatan">Kegiatan</option>
                <option value="Galeri">Galeri</option>
              </select>
            </div>

            {/* Isi Konten */}
            <div className="konten-form-group">
              <label>Isi Konten *</label>

              <textarea
                name="isi_konten"
                value={form.isi_konten}
                onChange={handleChange}
                placeholder="Tuliskan isi konten..."
                rows="5"
                required
              />
            </div>

            {/* Upload Gambar */}
            <div className="konten-form-group">
              <label>Upload Gambar dari Komputer</label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePilihGambar}
                disabled={menyimpan}
              />

              <small>
                Format JPG, PNG, atau WEBP. Maksimal 5 MB.
              </small>

              {/* Preview Gambar */}
              {previewGambar && (
                <div className="konten-image-preview">

                  <img
                    src={previewGambar}
                    alt="Preview gambar konten"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      bersihkanPreviewGambar();

                      setFileGambar(null);
                      setPreviewGambar("");

                      setForm((prev) => ({
                        ...prev,
                        alamat_gambar: "",
                      }));
                    }}
                    disabled={menyimpan}
                  >
                    Hapus Pilihan Gambar
                  </button>

                </div>
              )}
            </div>

            {/* URL Gambar */}
            <div className="konten-form-group">
              <label>Atau Masukkan URL Gambar</label>

              <input
                type="url"
                name="alamat_gambar"
                value={form.alamat_gambar}
                onChange={(e) => {
                  bersihkanPreviewGambar();

                  setFileGambar(null);

                  setForm((prev) => ({
                    ...prev,
                    alamat_gambar: e.target.value,
                  }));

                  setPreviewGambar(e.target.value);
                }}
                placeholder="https://contoh.com/gambar.jpg"
                disabled={menyimpan}
              />

              <small>
                Isi jika menggunakan gambar dari alamat URL lain.
              </small>
            </div>

            {/* Status Publikasi */}
            <label className="konten-checkbox">
              <input
                type="checkbox"
                name="status_publikasi"
                checked={form.status_publikasi}
                onChange={handleChange}
              />

              Publikasikan konten
            </label>

            {/* Pesan Error */}
            {error && (
              <div className="konten-error">
                {error}
              </div>
            )}

            {/* Tombol Form */}
            <div className="konten-form-actions">

              <button
                type="button"
                className="konten-cancel-button"
                onClick={resetForm}
                disabled={menyimpan}
              >
                Batal
              </button>

              <button
                type="submit"
                className="konten-save-button"
                disabled={menyimpan}
              >
                {menyimpan
                  ? "Mengunggah dan Menyimpan..."
                  : editId
                    ? "Simpan Perubahan"
                    : "Simpan Konten"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ==================================
          PENCARIAN DAN FILTER
      ================================== */}
      <div className="konten-filter">

        <input
          type="text"
          placeholder="Cari judul konten..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filterJenis}
          onChange={(e) => setFilterJenis(e.target.value)}
        >
          <option value="Semua">Semua Jenis</option>
          <option value="Profil">Profil</option>
          <option value="Program">Program</option>
          <option value="Kegiatan">Kegiatan</option>
          <option value="Galeri">Galeri</option>
        </select>

      </div>

      {/* ==================================
          DAFTAR KONTEN
      ================================== */}
      <div className="konten-table-container">

        {loading ? (
          <p className="konten-message">
            Memuat data konten...
          </p>
        ) : error && !formTerbuka ? (
          <div className="konten-error">
            Gagal mengambil data: {error}
          </div>
        ) : (
          <table className="konten-table">

            <thead>
              <tr>
                <th>No.</th>
                <th>Judul</th>
                <th>Jenis</th>
                <th>Status</th>
                <th>Tanggal Dibuat</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>

              {kontenTersaring.length > 0 ? (
                kontenTersaring.map((item, index) => (
                  <tr key={item.id}>

                    <td>{index + 1}</td>

                    <td>
                      <strong>{item.judul}</strong>
                    </td>

                    <td>{item.jenis_konten}</td>

                    <td>
                      <span
                        className={`konten-status ${
                          item.status_publikasi
                            ? "konten-published"
                            : "konten-draft"
                        }`}
                      >
                        {item.status_publikasi
                          ? "Dipublikasikan"
                          : "Draft"}
                      </span>
                    </td>

                    <td>
                      {item.dibuat_pada
                        ? new Date(
                            item.dibuat_pada
                          ).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })
                        : "-"}
                    </td>

                    <td>
                      <div className="konten-action-buttons">

                        <button
                          type="button"
                          className="konten-edit-button"
                          onClick={() => bukaFormEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="konten-delete-button"
                          onClick={() => handleHapus(item)}
                        >
                          Hapus
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="konten-empty">
                    Belum ada konten yang ditemukan.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        )}

      </div>

      {/* ==================================
          JUMLAH KONTEN
      ================================== */}
      <p className="konten-total">
        Menampilkan {kontenTersaring.length} dari {konten.length} konten.
      </p>

    </div>
  );
}

export default KontenPage;