import { useEffect, useState } from "react";

import {
  ambilDataWali,
  ambilRiwayatPembayaranWali,
} from "../../services/waliSantriService";

import "./RiwayatPembayaranWali.css";

function RiwayatPembayaranWali() {
  const [transaksi, setTransaksi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [kataKunci, setKataKunci] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  useEffect(() => {
    muatRiwayatPembayaran();
  }, []);

  async function muatRiwayatPembayaran() {
    try {
      setLoading(true);
      setError("");

      const dataWali = await ambilDataWali();

      const dataTransaksi = await ambilRiwayatPembayaranWali(
        dataWali.id
      );

      setTransaksi(dataTransaksi);
    } catch (err) {
      console.error("Gagal mengambil riwayat pembayaran:", err);
      setError(
        err.message || "Gagal mengambil riwayat pembayaran."
      );
    } finally {
      setLoading(false);
    }
  }

  function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(angka) || 0);
  }

  function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatPeriode(periode) {
    if (!periode) return "-";

    const [tahun, bulan] = periode.split("-");

    const namaBulan = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    return `${namaBulan[Number(bulan) - 1] || bulan} ${tahun}`;
  }

  function kelasStatus(status) {
    switch (status) {
      case "Berhasil":
        return "pembayaran-status-berhasil";

      case "Pending":
        return "pembayaran-status-pending";

      case "Gagal":
        return "pembayaran-status-gagal";

      default:
        return "pembayaran-status-pending";
    }
  }

  const transaksiBerhasil = transaksi.filter(
    (item) => item.status === "Berhasil"
  );

  const totalPembayaran = transaksiBerhasil.reduce(
    (total, item) => total + Number(item.jumlah || 0),
    0
  );

  const transaksiTerfilter = transaksi.filter((item) => {
    const namaSantri =
      item.tagihan?.santri?.nama_santri || "";

    const cocokNama = namaSantri
      .toLowerCase()
      .includes(kataKunci.toLowerCase());

    const cocokStatus =
      filterStatus === "Semua" ||
      item.status === filterStatus;

    return cocokNama && cocokStatus;
  });

  if (loading) {
    return (
      <div className="riwayat-wali-loading">
        Memuat riwayat pembayaran...
      </div>
    );
  }

  if (error) {
    return (
      <div className="riwayat-wali-error">
        <h3>Gagal Memuat Riwayat Pembayaran</h3>
        <p>{error}</p>

        <button onClick={muatRiwayatPembayaran}>
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="riwayat-wali-page">
      {/* HEADER */}
      <div className="riwayat-wali-heading">
        <div>
          <span>PORTAL WALI SANTRI</span>
          <h1>Riwayat Pembayaran</h1>
          <p>
            Pantau seluruh transaksi pembayaran administrasi santri.
          </p>
        </div>

        <button
          className="riwayat-refresh-button"
          onClick={muatRiwayatPembayaran}
        >
          ↻ Perbarui Data
        </button>
      </div>

      {/* RINGKASAN */}
      <div className="riwayat-summary">
        <div className="riwayat-summary-card">
          <span>Total Transaksi</span>
          <h2>{transaksi.length}</h2>
          <p>Seluruh transaksi</p>
        </div>

        <div className="riwayat-summary-card">
          <span>Transaksi Berhasil</span>
          <h2>{transaksiBerhasil.length}</h2>
          <p>Pembayaran terverifikasi</p>
        </div>

        <div className="riwayat-summary-card">
          <span>Total Pembayaran Berhasil</span>
          <h2>{formatRupiah(totalPembayaran)}</h2>
          <p>Akumulasi pembayaran</p>
        </div>
      </div>

      {/* TABEL RIWAYAT */}
      <div className="riwayat-wali-card">
        <div className="riwayat-card-heading">
          <div>
            <h2>Daftar Transaksi</h2>
            <p>Riwayat pembayaran seluruh santri Anda.</p>
          </div>
        </div>

        {/* FILTER */}
        <div className="riwayat-filter">
          <input
            type="text"
            placeholder="Cari nama santri..."
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="Semua">Semua Status</option>
            <option value="Berhasil">Berhasil</option>
            <option value="Pending">Pending</option>
            <option value="Gagal">Gagal</option>
          </select>
        </div>

        {transaksiTerfilter.length === 0 ? (
          <div className="riwayat-wali-empty">
            <div>💳</div>
            <h3>Belum Ada Riwayat Pembayaran</h3>
            <p>
              Riwayat transaksi yang sesuai belum tersedia.
            </p>
          </div>
        ) : (
          <div className="riwayat-table-wrapper">
            <table className="riwayat-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Nama Santri</th>
                  <th>Jenis Tagihan</th>
                  <th>Periode</th>
                  <th>Jumlah</th>
                  <th>Metode</th>
                  <th>Tanggal Pembayaran</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {transaksiTerfilter.map((item, index) => (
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
                      {formatPeriode(item.tagihan?.periode)}
                    </td>

                    <td className="riwayat-nominal">
                      {formatRupiah(item.jumlah)}
                    </td>

                    <td>
                      {item.metode_pembayaran || "-"}
                    </td>

                    <td>
                      {formatTanggal(item.dibayar_pada)}
                    </td>

                    <td>
                      <span
                        className={`riwayat-status ${kelasStatus(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="riwayat-wali-footer">
          Menampilkan {transaksiTerfilter.length} dari{" "}
          {transaksi.length} transaksi.
        </div>
      </div>

      {/* INFORMASI */}
      <div className="riwayat-information">
        <strong>Informasi</strong>
        <p>
          Transaksi dengan status Berhasil merupakan pembayaran
          yang telah diverifikasi oleh administrator pondok.
          Jika terdapat ketidaksesuaian, silakan hubungi pihak
          administrasi Pondok Tahfidz Ar-Rahman.
        </p>
      </div>
    </div>
  );
}

export default RiwayatPembayaranWali;