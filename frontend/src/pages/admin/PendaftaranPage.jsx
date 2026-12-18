import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllPendaftaran } from "../../services/pendaftaranService";
import "./PendaftaranPage.css";

function PendaftaranPage() {
  const navigate = useNavigate();

  const [pendaftaran, setPendaftaran] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPendaftaran() {
    try {
      setLoading(true);
      setError("");

      const data = await getAllPendaftaran();
      setPendaftaran(data);
    } catch (err) {
      console.error("Gagal mengambil pendaftaran:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPendaftaran();
  }, []);

  function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <div className="pendaftaran-page">
      <div className="pendaftaran-heading">
        <div>
          <h1>Data Pendaftaran Santri</h1>
          <p>Kelola dan periksa pendaftaran calon santri.</p>
        </div>

        <button onClick={loadPendaftaran}>
          Muat Ulang
        </button>
      </div>

      <div className="pendaftaran-summary">
        <h3>Total Pendaftaran</h3>
        <strong>{pendaftaran.length}</strong>
      </div>

      {loading ? (
        <p className="pendaftaran-message">
          Memuat data pendaftaran...
        </p>
      ) : error ? (
        <div className="pendaftaran-error">
          Gagal mengambil data: {error}
        </div>
      ) : pendaftaran.length === 0 ? (
        <div className="pendaftaran-empty">
          Belum ada data pendaftaran.
        </div>
      ) : (
        <div className="pendaftaran-table-wrapper">
          <table className="pendaftaran-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Nama Santri</th>
                <th>Nama Wali</th>
                <th>No. HP Wali</th>
                <th>Program</th>
                <th>Tanggal Daftar</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {pendaftaran.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{item.nama_santri}</td>
                  <td>{item.nama_wali || "-"}</td>
                  <td>{item.no_hp_wali || "-"}</td>
                  <td>{item.program || "-"}</td>
                  <td>{formatTanggal(item.didaftarkan_pada)}</td>
                  <td>
                    <span className="status-badge">
                      {item.status || "Belum ada status"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="detail-button"
                      onClick={() =>
                        navigate(`/admin/pendaftaran/${item.id}`)
                      }
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default PendaftaranPage;