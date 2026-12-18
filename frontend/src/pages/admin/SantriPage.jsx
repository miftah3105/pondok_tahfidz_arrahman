import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllSantri } from "../../services/santriService";
import "./SantriPage.css";

function SantriPage() {
  const navigate = useNavigate();

  const [santri, setSantri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [filterProgram, setFilterProgram] = useState("Semua");

  // Mengambil data santri dari Supabase.
  async function loadSantri() {
    try {
      setLoading(true);
      setError("");

      const data = await getAllSantri();
      setSantri(data);
    } catch (err) {
      console.error("Gagal mengambil data santri:", err);
      setError(err.message || "Terjadi kesalahan saat mengambil data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSantri();
  }, []);

  // Mengambil daftar program secara otomatis.
  const daftarProgram = [
    ...new Set(
      santri.map((item) => item.program).filter(Boolean)
    ),
  ];

  // Pencarian dan filter data santri.
  const santriTersaring = santri.filter((item) => {
    const cocokNama = item.nama_santri
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const cocokStatus =
      filterStatus === "Semua" ||
      item.status === filterStatus;

    const cocokProgram =
      filterProgram === "Semua" ||
      item.program === filterProgram;

    return cocokNama && cocokStatus && cocokProgram;
  });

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

  // Menentukan kelas tampilan berdasarkan status.
  function getStatusClass(status) {
    switch (status) {
      case "Aktif":
        return "status-aktif";

      case "Nonaktif":
        return "status-nonaktif";

      case "Menunggu Administrasi":
        return "status-menunggu";

      default:
        return "";
    }
  }

  return (
    <div className="santri-page">

      {/* Header halaman */}
      <div className="santri-page-header">
        <div>
          <h1>Data Santri</h1>
          <p>
            Kelola seluruh data santri Pondok Tahfidz Ar-Rahman.
          </p>
        </div>

        <button
          type="button"
          className="refresh-button"
          onClick={loadSantri}
          disabled={loading}
        >
          ↻ {loading ? "Memuat..." : "Refresh Data"}
        </button>
      </div>

      {/* Ringkasan data */}
      <div className="santri-summary">

        <div className="summary-card">
          <span>Total Santri</span>
          <h2>{santri.length}</h2>
        </div>

        <div className="summary-card">
          <span>Santri Aktif</span>
          <h2>
            {santri.filter((item) => item.status === "Aktif").length}
          </h2>
        </div>

        <div className="summary-card">
          <span>Menunggu Administrasi</span>
          <h2>
            {
              santri.filter(
                (item) =>
                  item.status === "Menunggu Administrasi"
              ).length
            }
          </h2>
        </div>

        <div className="summary-card">
          <span>Santri Nonaktif</span>
          <h2>
            {
              santri.filter(
                (item) => item.status === "Nonaktif"
              ).length
            }
          </h2>
        </div>

      </div>

      {/* Pencarian dan filter */}
      <div className="santri-filter">

        <input
          type="text"
          placeholder="Cari nama santri..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filterProgram}
          onChange={(e) => setFilterProgram(e.target.value)}
        >
          <option value="Semua">Semua Program</option>

          {daftarProgram.map((program) => (
            <option key={program} value={program}>
              {program}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="Semua">Semua Status</option>
          <option value="Menunggu Administrasi">
            Menunggu Administrasi
          </option>
          <option value="Aktif">Aktif</option>
          <option value="Nonaktif">Nonaktif</option>
        </select>

      </div>

      {/* Tabel data santri */}
      <div className="santri-table-container">

        {loading ? (
          <p className="santri-message">
            Memuat data santri...
          </p>

        ) : error ? (
          <div className="santri-error">
            Gagal mengambil data: {error}
          </div>

        ) : (
          <table className="santri-table">

            <thead>
              <tr>
                <th>No.</th>
                <th>Nama Santri</th>
                <th>Program</th>
                <th>Tanggal Bergabung</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {santriTersaring.length > 0 ? (
                santriTersaring.map((item, index) => (
                  <tr key={item.id}>

                    <td>{index + 1}</td>

                    <td>
                      <strong>{item.nama_santri}</strong>
                    </td>

                    <td>{item.program || "-"}</td>

                    <td>
                      {formatTanggal(item.tanggal_bergabung)}
                    </td>

                    <td>
                      <span
                        className={`santri-status ${getStatusClass(
                          item.status
                        )}`}
                      >
                        {item.status || "-"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="refresh-button"
                        onClick={() =>
                          navigate(`/admin/santri/${item.id}`)
                        }
                      >
                        Lihat Detail
                      </button>
                    </td>

                  </tr>
                ))

              ) : (
                <tr>
                  <td colSpan="6" className="empty-data">
                    Tidak ada data santri yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        )}

      </div>

      <p className="santri-total">
        Menampilkan {santriTersaring.length} dari {santri.length} santri.
      </p>

    </div>
  );
}

export default SantriPage;