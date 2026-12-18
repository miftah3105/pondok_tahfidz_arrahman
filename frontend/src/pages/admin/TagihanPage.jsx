import { useEffect, useState } from "react";
import {
  getAllTagihan,
  generateTagihanSPP,
} from "../../services/tagihanService";
import "./TagihanPage.css";

function TagihanPage() {
  const [tagihan, setTagihan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filterJenis, setFilterJenis] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");

  // State Generate SPP.
  const [periode, setPeriode] = useState("2027-01");
  const [tanggalJatuhTempo, setTanggalJatuhTempo] =
    useState("2027-01-10");
  const [generating, setGenerating] = useState(false);

  // Mengambil data tagihan dari Supabase.
  async function loadTagihan() {
    try {
      setLoading(true);
      setError("");

      const data = await getAllTagihan();
      setTagihan(data);
    } catch (err) {
      console.error("Gagal mengambil data tagihan:", err);
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTagihan();
  }, []);

  // Membuat tagihan SPP seluruh santri aktif.
  async function handleGenerateSPP() {
    if (!periode || !tanggalJatuhTempo) {
      alert("Periode dan tanggal jatuh tempo wajib diisi.");
      return;
    }

    if (tanggalJatuhTempo.slice(0, 7) !== periode) {
      alert(
        "Tanggal jatuh tempo harus berada pada periode tagihan yang dipilih."
      );
      return;
    }

    const konfirmasi = window.confirm(
      `Buat tagihan SPP sebesar Rp150.000 untuk seluruh santri aktif pada periode ${periode}?`
    );

    if (!konfirmasi) return;

    try {
      setGenerating(true);

      const hasil = await generateTagihanSPP(
        periode,
        tanggalJatuhTempo
      );

      alert(
        `${hasil.pesan}\n\n` +
          `Tagihan dibuat: ${hasil.jumlahDibuat}\n` +
          `Santri dilewati: ${hasil.jumlahDilewati}`
      );

      await loadTagihan();
    } catch (err) {
      console.error("Gagal membuat tagihan SPP:", err);

      alert(
        "Gagal membuat tagihan SPP: " +
          (err.message || "Terjadi kesalahan.")
      );
    } finally {
      setGenerating(false);
    }
  }

  // Format nominal rupiah.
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

    return new Date(
      tanggal + "T00:00:00"
    ).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  // Mengambil daftar jenis tagihan.
  const daftarJenis = [
    ...new Set(
      tagihan.map((item) => item.jenis_tagihan).filter(Boolean)
    ),
  ];

  // Pencarian dan filter tagihan.
  const tagihanTersaring = tagihan.filter((item) => {
    const namaSantri = item.santri?.nama_santri || "";

    const cocokNama = namaSantri
      .toLowerCase()
      .includes(search.toLowerCase());

    const cocokJenis =
      filterJenis === "Semua" ||
      item.jenis_tagihan === filterJenis;

    const cocokStatus =
      filterStatus === "Semua" ||
      item.status === filterStatus;

    return cocokNama && cocokJenis && cocokStatus;
  });

  // Menghitung ringkasan tagihan.
  const totalTagihan = tagihan.length;

  const belumDibayar = tagihan.filter(
    (item) => item.status === "Belum Dibayar"
  ).length;

  const pending = tagihan.filter(
    (item) => item.status === "Pending"
  ).length;

  const lunas = tagihan.filter(
    (item) => item.status === "Lunas"
  ).length;

  return (
    <div className="tagihan-page">
      {/* Header */}
      <div className="tagihan-page-header">
        <div>
          <h1>Data Tagihan</h1>
          <p>
            Kelola tagihan biaya pendaftaran dan SPP santri.
          </p>
        </div>

        <button
          className="tagihan-refresh-button"
          onClick={loadTagihan}
          disabled={loading || generating}
        >
          ↻ Refresh Data
        </button>
      </div>

      {/* Generate Tagihan SPP */}
      <div className="generate-spp-card">
        <div>
          <h3>Generate Tagihan SPP</h3>
          <p>
            Buat tagihan SPP sebesar Rp150.000 untuk seluruh
            santri aktif. Sistem akan melewati santri yang
            sudah memiliki tagihan pada periode tersebut.
          </p>
        </div>

        <div className="generate-spp-form">
          <div>
            <label>Periode Tagihan</label>
            <input
              type="month"
              value={periode}
              onChange={(e) => {
                const nilai = e.target.value;
                setPeriode(nilai);

                if (nilai) {
                  setTanggalJatuhTempo(`${nilai}-10`);
                }
              }}
            />
          </div>

          <div>
            <label>Tanggal Jatuh Tempo</label>
            <input
              type="date"
              value={tanggalJatuhTempo}
              onChange={(e) =>
                setTanggalJatuhTempo(e.target.value)
              }
            />
          </div>

          <button
            onClick={handleGenerateSPP}
            disabled={generating || loading}
          >
            {generating
              ? "Memproses..."
              : "+ Generate Tagihan SPP"}
          </button>
        </div>
      </div>

      {/* Ringkasan */}
      <div className="tagihan-summary">
        <div className="tagihan-summary-card">
          <span>Total Tagihan</span>
          <h2>{totalTagihan}</h2>
        </div>

        <div className="tagihan-summary-card">
          <span>Belum Dibayar</span>
          <h2>{belumDibayar}</h2>
        </div>

        <div className="tagihan-summary-card">
          <span>Menunggu Pembayaran</span>
          <h2>{pending}</h2>
        </div>

        <div className="tagihan-summary-card">
          <span>Lunas</span>
          <h2>{lunas}</h2>
        </div>
      </div>

      {/* Pencarian dan Filter */}
      <div className="tagihan-filter">
        <input
          type="text"
          placeholder="Cari nama santri..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filterJenis}
          onChange={(e) => setFilterJenis(e.target.value)}
        >
          <option value="Semua">Semua Jenis Tagihan</option>

          {daftarJenis.map((jenis) => (
            <option key={jenis} value={jenis}>
              {jenis}
            </option>
          ))}
        </select>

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

      {/* Tabel Tagihan */}
      <div className="tagihan-table-container">
        {loading ? (
          <p className="tagihan-message">
            Memuat data tagihan...
          </p>
        ) : error ? (
          <div className="tagihan-error">
            <p>Gagal mengambil data: {error}</p>

            <button onClick={loadTagihan}>
              Coba Lagi
            </button>
          </div>
        ) : (
          <table className="tagihan-table">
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
              {tagihanTersaring.length > 0 ? (
                tagihanTersaring.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>

                    <td>
                      <strong>
                        {item.santri?.nama_santri || "-"}
                      </strong>
                    </td>

                    <td>{item.jenis_tagihan}</td>
                    <td>{item.periode || "-"}</td>
                    <td>{formatRupiah(item.jumlah)}</td>

                    <td>
                      {formatTanggal(item.tanggal_jatuh_tempo)}
                    </td>

                    <td>
                      <span
                        className={`tagihan-status status-${(
                          item.status || ""
                        )
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {item.status || "-"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="tagihan-empty">
                    Tidak ada data tagihan yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <p className="tagihan-total">
        Menampilkan {tagihanTersaring.length} dari{" "}
        {tagihan.length} tagihan.
      </p>
    </div>
  );
}

export default TagihanPage;