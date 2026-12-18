import { useEffect, useState } from "react";
import {
  getAllTransaksi,
  verifikasiTransaksi,
} from "../../services/transaksiService";
import "./TransaksiPage.css";

function TransaksiPage() {
  const [transaksi, setTransaksi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  const [verifyingId, setVerifyingId] = useState(null);

  // Mengambil data transaksi dari Supabase.
  async function loadTransaksi() {
    try {
      setLoading(true);
      setError("");

      const data = await getAllTransaksi();
      setTransaksi(data);
    } catch (err) {
      console.error("Gagal mengambil data transaksi:", err);
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransaksi();
  }, []);

  // Format nominal rupiah.
  function formatRupiah(nominal) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(nominal || 0);
  }

  // Format tanggal dan waktu.
  function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Memverifikasi pembayaran.
  async function handleVerifikasi(item) {
    if (verifyingId !== null) return;

    const namaSantri =
      item.tagihan?.santri?.nama_santri || "santri";

    const konfirmasi = window.confirm(
      `Verifikasi pembayaran ${namaSantri} sebesar ${formatRupiah(
        item.jumlah
      )}?\n\nPastikan pembayaran sudah diterima dan bukti pembayaran telah diperiksa.\n\nStatus transaksi akan menjadi Berhasil dan tagihan menjadi Lunas.`
    );

    if (!konfirmasi) return;

    try {
      setVerifyingId(item.id);
      setError("");

      const hasil = await verifikasiTransaksi(item.id);

      alert(
        hasil?.message ||
          "Pembayaran berhasil diverifikasi."
      );

      await loadTransaksi();
    } catch (err) {
      console.error("Gagal memverifikasi pembayaran:", err);

      alert(
        "Gagal memverifikasi pembayaran: " +
          (err.message || "Terjadi kesalahan.")
      );

      // Memuat ulang data agar status terbaru ditampilkan.
      await loadTransaksi();
    } finally {
      setVerifyingId(null);
    }
  }

  // Pencarian dan filter transaksi.
  const transaksiTersaring = transaksi.filter((item) => {
    const namaSantri =
      item.tagihan?.santri?.nama_santri || "";

    const cocokNama = namaSantri
      .toLowerCase()
      .includes(search.toLowerCase());

    const cocokStatus =
      filterStatus === "Semua" ||
      item.status === filterStatus;

    return cocokNama && cocokStatus;
  });

  // Ringkasan transaksi.
  const totalTransaksi = transaksi.length;

  const transaksiPending = transaksi.filter(
    (item) => item.status === "Pending"
  ).length;

  const transaksiBerhasil = transaksi.filter(
    (item) => item.status === "Berhasil"
  ).length;

  const transaksiGagal = transaksi.filter(
    (item) => item.status === "Gagal"
  ).length;

  // Total nominal transaksi yang berhasil.
  const totalPembayaran = transaksi
    .filter((item) => item.status === "Berhasil")
    .reduce((total, item) => total + Number(item.jumlah || 0), 0);

  return (
    <div className="transaksi-page">
      {/* Header */}
      <div className="transaksi-page-header">
        <div>
          <h1>Data Transaksi</h1>
          <p>
            Kelola dan pantau riwayat pembayaran santri.
          </p>
        </div>

        <button
          className="transaksi-refresh-button"
          onClick={loadTransaksi}
          disabled={loading || verifyingId !== null}
        >
          ↻ Refresh Data
        </button>
      </div>

      {/* Ringkasan */}
      <div className="transaksi-summary">
        <div className="transaksi-summary-card">
          <span>Total Transaksi</span>
          <h2>{totalTransaksi}</h2>
        </div>

        <div className="transaksi-summary-card">
          <span>Menunggu Verifikasi</span>
          <h2>{transaksiPending}</h2>
        </div>

        <div className="transaksi-summary-card">
          <span>Berhasil</span>
          <h2>{transaksiBerhasil}</h2>
        </div>

        <div className="transaksi-summary-card">
          <span>Gagal</span>
          <h2>{transaksiGagal}</h2>
        </div>
      </div>

      {/* Total Pembayaran */}
      <div className="transaksi-total-pembayaran">
        <span>Total Pembayaran Berhasil</span>
        <h2>{formatRupiah(totalPembayaran)}</h2>
      </div>

      {/* Pencarian dan Filter */}
      <div className="transaksi-filter">
        <input
          type="text"
          placeholder="Cari nama santri..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="Semua">Semua Status</option>
          <option value="Pending">Pending</option>
          <option value="Berhasil">Berhasil</option>
          <option value="Gagal">Gagal</option>
        </select>
      </div>

      {/* Tabel Transaksi */}
      <div className="transaksi-table-container">
        {loading ? (
          <p className="transaksi-message">
            Memuat data transaksi...
          </p>
        ) : error ? (
          <div className="transaksi-error">
            <p>Gagal mengambil data: {error}</p>

            <button onClick={loadTransaksi}>
              Coba Lagi
            </button>
          </div>
        ) : (
          <table className="transaksi-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Nama Santri</th>
                <th>Jenis Tagihan</th>
                <th>Periode</th>
                <th>Jumlah</th>
                <th>Metode Pembayaran</th>
                <th>Tanggal Pembayaran</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {transaksiTersaring.length > 0 ? (
                transaksiTersaring.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>

                    <td>
                      <strong>
                        {item.tagihan?.santri?.nama_santri || "-"}
                      </strong>
                    </td>

                    <td>
                      {item.tagihan?.jenis_tagihan || "-"}
                    </td>

                    <td>
                      {item.tagihan?.periode || "-"}
                    </td>

                    <td>{formatRupiah(item.jumlah)}</td>

                    <td>
                      {item.metode_pembayaran || "-"}
                    </td>

                    <td>
                      {formatTanggal(
                        item.dibayar_pada || item.dibuat_pada
                      )}
                    </td>

                    <td>
                      <span
                        className={`transaksi-status status-${(
                          item.status || ""
                        )
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {item.status || "-"}
                      </span>
                    </td>

                    <td>
                      {item.status === "Pending" ? (
                        <button
                          className="transaksi-verify-button"
                          onClick={() => handleVerifikasi(item)}
                          disabled={verifyingId !== null}
                        >
                          {verifyingId === item.id
                            ? "Memproses..."
                            : "Verifikasi"}
                        </button>
                      ) : (
                        <span className="transaksi-no-action">
                          -
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="transaksi-empty">
                    Tidak ada data transaksi yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <p className="transaksi-total">
        Menampilkan {transaksiTersaring.length} dari{" "}
        {transaksi.length} transaksi.
      </p>
    </div>
  );
}

export default TransaksiPage;