import { useEffect, useState } from "react";
import { getLaporanKeuangan } from "../../services/laporanService";
import "./LaporanPage.css";

function LaporanPage() {
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Periode awal menggunakan bulan saat ini.
  const [periode, setPeriode] = useState(() => {
    return new Date().toISOString().slice(0, 7);
  });

  // Mengambil laporan keuangan.
  async function loadLaporan() {
    try {
      setLoading(true);
      setError("");

      const data = await getLaporanKeuangan(periode);

      setLaporan(data);
    } catch (err) {
      console.error("Gagal mengambil laporan:", err);
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLaporan();
  }, [periode]);

  // Format rupiah.
  function formatRupiah(nominal) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(nominal || 0);
  }

  // Format tanggal.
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

  // Menghitung pemasukan berdasarkan jenis tagihan.
  const totalPemasukan = laporan.reduce(
    (total, item) => total + Number(item.jumlah || 0),
    0
  );

  const pemasukanPendaftaran = laporan
    .filter(
      (item) =>
        item.tagihan?.jenis_tagihan === "Pendaftaran"
    )
    .reduce(
      (total, item) => total + Number(item.jumlah || 0),
      0
    );

  const pemasukanSPP = laporan
    .filter(
      (item) => item.tagihan?.jenis_tagihan === "SPP"
    )
    .reduce(
      (total, item) => total + Number(item.jumlah || 0),
      0
    );

  // Jumlah transaksi.
  const jumlahTransaksi = laporan.length;

  // Nama bulan untuk judul laporan.
  function formatPeriode(nilai) {
    if (!nilai) return "";

    const [tahun, bulan] = nilai.split("-");

    return new Date(
      Number(tahun),
      Number(bulan) - 1,
      1
    ).toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
  }

  // Ekspor laporan menjadi CSV.
  function exportCSV() {
    if (laporan.length === 0) {
      alert("Tidak ada data laporan untuk diekspor.");
      return;
    }

    const header = [
      "No",
      "Nama Santri",
      "Jenis Tagihan",
      "Periode Tagihan",
      "Jumlah",
      "Metode Pembayaran",
      "Nomor Referensi",
      "Tanggal Pembayaran",
      "Status",
    ];

    const rows = laporan.map((item, index) => [
      index + 1,
      item.tagihan?.santri?.nama_santri || "-",
      item.tagihan?.jenis_tagihan || "-",
      item.tagihan?.periode || "-",
      item.jumlah || 0,
      item.metode_pembayaran || "-",
      item.nomor_referensi || "-",
      item.dibayar_pada || "-",
      item.status || "-",
    ]);

    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      header.map(escapeCSV).join(","),
      ...rows.map((row) =>
        row.map(escapeCSV).join(",")
      ),
    ].join("\n");

    // BOM agar karakter CSV terbaca dengan baik di Excel.
    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Laporan-Keuangan-${periode}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  return (
    <div className="laporan-page">
      {/* Header */}
      <div className="laporan-page-header">
        <div>
          <h1>Laporan Keuangan</h1>
          <p>
            Pantau pemasukan pondok dari pembayaran
            pendaftaran dan SPP santri.
          </p>
        </div>

        <div className="laporan-header-actions">
          <button
            className="laporan-refresh-button"
            onClick={loadLaporan}
            disabled={loading}
          >
            ↻ Refresh
          </button>

          <button
            className="laporan-print-button"
            onClick={() => window.print()}
          >
            Cetak Laporan
          </button>
        </div>
      </div>

      {/* Filter Periode */}
      <div className="laporan-filter-card">
        <div>
          <label htmlFor="periode-laporan">
            Periode Laporan
          </label>

          <input
            id="periode-laporan"
            type="month"
            value={periode}
            onChange={(e) => setPeriode(e.target.value)}
          />
        </div>

        <div className="laporan-periode-info">
          Laporan bulan: <strong>{formatPeriode(periode)}</strong>
        </div>
      </div>

      {loading ? (
        <div className="laporan-message">
          Memuat laporan keuangan...
        </div>
      ) : error ? (
        <div className="laporan-error">
          <p>Gagal mengambil laporan: {error}</p>

          <button onClick={loadLaporan}>
            Coba Lagi
          </button>
        </div>
      ) : (
        <>
          {/* Ringkasan Keuangan */}
          <div className="laporan-summary">
            <div className="laporan-summary-card laporan-summary-main">
              <span>Total Pemasukan</span>
              <h2>{formatRupiah(totalPemasukan)}</h2>
              <small>{formatPeriode(periode)}</small>
            </div>

            <div className="laporan-summary-card">
              <span>Pemasukan Pendaftaran</span>
              <h2>{formatRupiah(pemasukanPendaftaran)}</h2>
            </div>

            <div className="laporan-summary-card">
              <span>Pemasukan SPP</span>
              <h2>{formatRupiah(pemasukanSPP)}</h2>
            </div>

            <div className="laporan-summary-card">
              <span>Transaksi Berhasil</span>
              <h2>{jumlahTransaksi}</h2>
            </div>
          </div>

          {/* Rincian Pemasukan */}
          <div className="laporan-section">
            <div className="laporan-section-header">
              <div>
                <h3>Rincian Pemasukan</h3>
                <p>
                  Rekap pemasukan berdasarkan jenis tagihan.
                </p>
              </div>
            </div>

            <div className="laporan-rincian">
              <div className="laporan-rincian-item">
                <div>
                  <span className="laporan-rincian-dot pendaftaran-dot"></span>
                  <span>Biaya Pendaftaran</span>
                </div>

                <strong>
                  {formatRupiah(pemasukanPendaftaran)}
                </strong>
              </div>

              <div className="laporan-rincian-item">
                <div>
                  <span className="laporan-rincian-dot spp-dot"></span>
                  <span>SPP Santri</span>
                </div>

                <strong>
                  {formatRupiah(pemasukanSPP)}
                </strong>
              </div>

              <div className="laporan-rincian-total">
                <span>Total Pemasukan</span>
                <strong>
                  {formatRupiah(totalPemasukan)}
                </strong>
              </div>
            </div>
          </div>

          {/* Riwayat Transaksi */}
          <div className="laporan-section">
            <div className="laporan-section-header">
              <div>
                <h3>Riwayat Pembayaran</h3>
                <p>
                  Daftar transaksi yang berhasil pada periode{" "}
                  {formatPeriode(periode)}.
                </p>
              </div>

              <button
                className="laporan-export-button"
                onClick={exportCSV}
                disabled={laporan.length === 0}
              >
                ↓ Ekspor CSV
              </button>
            </div>

            <div className="laporan-table-container">
              <table className="laporan-table">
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
                  </tr>
                </thead>

                <tbody>
                  {laporan.length > 0 ? (
                    laporan.map((item, index) => (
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
                          {formatTanggal(item.dibayar_pada)}
                        </td>

                        <td>
                          <span className="laporan-status">
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="laporan-empty">
                        Belum ada pemasukan pada periode ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="laporan-table-footer">
              Menampilkan {laporan.length} transaksi berhasil.
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default LaporanPage;