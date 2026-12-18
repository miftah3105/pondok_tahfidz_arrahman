import { useEffect, useState } from "react";
import { ambilDataWali, ambilDataSantriWali } from "../../services/waliSantriService";
import "./DataSantriWali.css";

function DataSantriWali() {
  const [santri, setSantri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function muatDataSantri() {
      try {
        setLoading(true);
        setError("");

        const dataWali = await ambilDataWali();
        const dataSantri = await ambilDataSantriWali(dataWali.id);

        setSantri(dataSantri);
      } catch (err) {
        console.error("Gagal mengambil data santri:", err);
        setError(err.message || "Gagal mengambil data santri.");
      } finally {
        setLoading(false);
      }
    }

    muatDataSantri();
  }, []);

  function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function kelasStatus(status) {
    if (status === "Aktif") return "santri-status-aktif";
    if (status === "Nonaktif") return "santri-status-nonaktif";

    return "santri-status-menunggu";
  }

  if (loading) {
    return <div className="santri-wali-loading">Memuat data santri...</div>;
  }

  if (error) {
    return (
      <div className="santri-wali-error">
        <h3>Gagal Memuat Data</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="data-santri-wali">
      {/* HEADER HALAMAN */}
      <div className="santri-wali-heading">
        <div>
          <span className="santri-wali-label">PORTAL WALI SANTRI</span>
          <h1>Data Santri</h1>
          <p>
            Informasi seluruh santri yang terdaftar pada akun wali Anda.
          </p>
        </div>

        <div className="santri-wali-total">
          <span>Total Santri</span>
          <strong>{santri.length}</strong>
        </div>
      </div>

      {/* DAFTAR SANTRI */}
      <div className="santri-wali-card">
        <div className="santri-wali-card-heading">
          <div>
            <h2>Daftar Santri</h2>
            <p>Data santri Pondok Tahfidz Ar-Rahman.</p>
          </div>
        </div>

        {santri.length === 0 ? (
          <div className="santri-wali-empty">
            <div className="santri-wali-empty-icon">👨‍🎓</div>
            <h3>Belum Ada Data Santri</h3>
            <p>
              Data santri yang terhubung dengan akun Anda belum tersedia.
            </p>
          </div>
        ) : (
          <div className="santri-wali-table-wrapper">
            <table className="santri-wali-table">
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

                    <td>
                      <div className="santri-wali-name">
                        <div className="santri-wali-avatar">
                          {item.nama_santri?.charAt(0)?.toUpperCase() || "S"}
                        </div>
                        <strong>{item.nama_santri}</strong>
                      </div>
                    </td>

                    <td>{item.program || "-"}</td>

                    <td>
                      <span className={`santri-wali-status ${kelasStatus(item.status)}`}>
                        {item.status}
                      </span>
                    </td>

                    <td>{formatTanggal(item.tanggal_bergabung)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* INFORMASI */}
      <div className="santri-wali-information">
        <strong>Informasi</strong>
        <p>
          Jika terdapat ketidaksesuaian data santri, silakan hubungi
          administrator Pondok Tahfidz Ar-Rahman.
        </p>
      </div>
    </div>
  );
}

export default DataSantriWali;