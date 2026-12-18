import { supabase } from "../config/supabase";

// Mengambil seluruh transaksi beserta informasi tagihan dan santri.
export async function getAllTransaksi() {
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
        jumlah,
        status,
        santri (
          nama_santri
        )
      )
    `)
    .order("dibuat_pada", { ascending: false });

  if (error) throw error;

  return data || [];
}

// Mengambil detail transaksi berdasarkan ID.
export async function getTransaksiById(id) {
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
        jumlah,
        status,
        santri (
          nama_santri
        )
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

// Memverifikasi pembayaran melalui fungsi database Supabase.
export async function verifikasiTransaksi(id) {
  if (!id) {
    throw new Error("ID transaksi tidak ditemukan.");
  }

  // Memastikan transaksi masih berstatus Pending.
  const { data: transaksi, error: errorTransaksi } =
    await supabase
      .from("transaksi")
      .select("id, status")
      .eq("id", id)
      .single();

  if (errorTransaksi) throw errorTransaksi;

  if (transaksi.status !== "Pending") {
    throw new Error(
      "Transaksi ini sudah diproses dan tidak dapat diverifikasi kembali."
    );
  }

  // Menjalankan fungsi verifikasi di database.
  const { data, error } = await supabase.rpc(
    "verifikasi_transaksi",
    {
      p_transaksi_id: id,
    }
  );

  if (error) throw error;

  return data;
}