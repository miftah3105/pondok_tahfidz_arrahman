import { supabase } from "../config/supabase";

// Mengambil transaksi berhasil berdasarkan periode bulan.
export async function getLaporanKeuangan(periode) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(periode)) {
    throw new Error("Format periode harus YYYY-MM.");
  }

  // Menentukan batas awal dan akhir bulan.
  const [tahun, bulan] = periode.split("-").map(Number);

  const tanggalAwal = new Date(
    Date.UTC(tahun, bulan - 1, 1)
  ).toISOString();

  const tanggalAkhir = new Date(
    Date.UTC(tahun, bulan, 1)
  ).toISOString();

  // Mengambil transaksi yang sudah berhasil.
  const { data, error } = await supabase
    .from("transaksi")
    .select(`
      id,
      tagihan_id,
      metode_pembayaran,
      jumlah,
      nomor_referensi,
      status,
      dibayar_pada,
      dibuat_pada,
      tagihan (
        jenis_tagihan,
        periode,
        santri (
          nama_santri
        )
      )
    `)
    .eq("status", "Berhasil")
    .not("dibayar_pada", "is", null)
    .gte("dibayar_pada", tanggalAwal)
    .lt("dibayar_pada", tanggalAkhir)
    .order("dibayar_pada", { ascending: false });

  if (error) throw error;

  return data || [];
}