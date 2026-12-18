import { useEffect, useState } from "react";

import {
  ambilDataWali,
  ambilTagihanWali,
} from "../../services/waliSantriService";

import "./TagihanWali.css";

function TagihanWali() {
  const [tagihan, setTagihan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [kataKunci, setKataKunci] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  useEffect(() => {
    muatTagihan();
  }, []);

  async function muatTagihan() {
    try {
      setLoading(true);
      setError("");

      const dataWali = await ambilDataWali();
      const dataTagihan = await ambilTagihanWali(dataWali.id);

      setTagihan(dataTagihan);
    } catch (err) {
      console.error("Gagal mengambil tagihan:", err);
      setError(err.message || "Gagal mengambil data tagihan.");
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
      case "Lunas":
        return "tagihan-status-lunas";

      case "Pending":
        return "tagihan-status-pending";

      case "Gagal":
        return "tagihan-status-gagal";

      case "Kedaluwarsa":
        return "tagihan-status-kedaluwarsa";

      default:
        return "tagihan-status-belum";
    }
  }

  const tagihanBelumLunas = tagihan.filter(
    (item) => item.status !== "Lunas"
  );

  const totalBelumLunas = tagihanBelumLunas.reduce(
    (total, item) => total + Number(item.jumlah || 0),
    0
  );

  const totalLunas = tagihan
    .filter((item) => item.status === "Lunas")
    .reduce((total, item) => total + Number(item.jumlah || 0), 0);

  const tagihanTerfilter = tagihan.filter((item) => {
    const namaSantri = item.santri?.nama_santri || "";

    const cocokNama = namaSantri
      .toLowerCase()
      .includes(kataKunci.toLowerCase());

    const cocokStatus =
      filterStatus === "Semua" || item.status === filterStatus;

    return cocokNama && cocokStatus;
  });

  if (loading) {
    return (
      <div className="tagihan-wali-loading">
        Memuat data tagihan...
      </div>
    );
  }

  if (error) {
    return (
      <div className="tagihan-wali-error">
        <h3>Gagal Memuat Tagihan</h3>
        <p>{error}</p>

        <button onClick={muatTagihan}>
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="tagihan-wali-page">
      {/* HEADER */}
      <div className="tagihan-wali-heading">
        <div>
          <span>PORTAL WALI SANTRI</span>
          <h1>Tagihan Pembayaran</h1>
          <p>
            Pantau seluruh tagihan administrasi santri Anda.
          </p>
        </div>

        <button
          className="tagihan-refresh-button"
          onClick={muatTagihan}
        >
          ↻ Perbarui Data
        </button>
      </div>

      {/* RINGKASAN */}
      <div className="tagihan-summary">
        <div className="tagihan-summary-card">
          <span>Total Tagihan</span>
          <h2>{tagihan.length}</h2>
          <p>Seluruh tagihan</p>
        </div>

        <div className="tagihan-summary-card">
          <span>Belum Lunas</span>
          <h2>{formatRupiah(totalBelumLunas)}</h2>
          <p>{tagihanBelumLunas.length} tagihan</p>
        </div>

        <div className="tagihan-summary-card">
          <span>Sudah Dibayar</span>
          <h2>{formatRupiah(totalLunas)}</h2>
          <p>
            {tagihan.filter((item) => item.status === "Lunas").length} tagihan lunas
          </p>
        </div>
      </div>

      {/* DAFTAR TAGIHAN */}
      <div className="tagihan-wali-card">
        <div className="tagihan-wali-card-heading">
          <div>
            <h2>Daftar Tagihan</h2>
            <p>Rincian kewajiban pembayaran santri.</p>
          </div>
        </div>

        {/* FILTER */}
        <div className="tagihan-wali-filter">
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
            <option value="Belum Dibayar">Belum Dibayar</option>
            <option value="Pending">Pending</option>
            <option value="Lunas">Lunas</option>
            <option value="Gagal">Gagal</option>
            <option value="Kedaluwarsa">Kedaluwarsa</option>
          </select>
        </div>

        {/* TABEL */}
        {tagihanTerfilter.length === 0 ? (
          <div className="tagihan-wali-empty">
            <div>📄</div>
            <h3>Tagihan Tidak Ditemukan</h3>
            <p>
              Belum ada tagihan yang sesuai dengan pencarian Anda.
            </p>
          </div>
        ) : (
          <div className="tagihan-wali-table-wrapper">
            <table className="tagihan-wali-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Nama Santri</th>
                  <th>Jenis Tagihan</th>
                  <th>Periode</th>
                  <th>Jumlah</th>
                  <th>Jatuh Tempo</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {tagihanTerfilter.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>

                    <td>
                      <strong>
                        {item.santri?.nama_santri || "-"}
                      </strong>
                    </td>

                    <td>{item.jenis_tagihan}</td>

                    <td>
                      {item.jenis_tagihan === "SPP"
                        ? formatPeriode(item.periode)
                        : "-"}
                    </td>

                    <td className="tagihan-nominal">
                      {formatRupiah(item.jumlah)}
                    </td>

                    <td>
                      {formatTanggal(item.tanggal_jatuh_tempo)}
                    </td>

                    <td>
                      <span
                        className={`tagihan-wali-status ${kelasStatus(item.status)}`}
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

        <div className="tagihan-wali-footer">
          Menampilkan {tagihanTerfilter.length} dari {tagihan.length} tagihan.
        </div>
      </div>

      {/* INFORMASI */}
      <div className="tagihan-wali-information">
        <strong>Informasi Pembayaran</strong>
        <p>
          Biaya pendaftaran sebesar Rp100.000 dan SPP sebesar
          Rp150.000 per bulan. Untuk pembayaran dan konfirmasi
          administrasi, silakan hubungi pihak administrator pondok.
        </p>
      </div>
    </div>
  );
}

export default TagihanWali;