import { supabase } from "../config/supabase";

// Mengambil seluruh data tagihan beserta nama santri.
export async function getAllTagihan() {
  const { data, error } = await supabase
    .from("tagihan")
    .select(`
      id,
      santri_id,
      jenis_tagihan,
      periode,
      jumlah,
      tanggal_jatuh_tempo,
      status,
      dibuat_pada,
      santri (
        nama_santri
      )
    `)
    .order("dibuat_pada", { ascending: false });

  if (error) throw error;

  return data || [];
}

// Mengambil detail tagihan berdasarkan ID.
export async function getTagihanById(id) {
  const { data, error } = await supabase
    .from("tagihan")
    .select(`
      id,
      santri_id,
      jenis_tagihan,
      periode,
      jumlah,
      tanggal_jatuh_tempo,
      status,
      dibuat_pada,
      santri (
        nama_santri
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

// Membuat tagihan SPP untuk seluruh santri aktif.
export async function generateTagihanSPP(
  periode,
  tanggalJatuhTempo
) {
  // Validasi periode.
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(periode)) {
    throw new Error("Format periode harus YYYY-MM.");
  }

  // Validasi tanggal jatuh tempo.
  if (
    !tanggalJatuhTempo ||
    !/^\d{4}-\d{2}-\d{2}$/.test(tanggalJatuhTempo)
  ) {
    throw new Error("Tanggal jatuh tempo tidak valid.");
  }

  // Tanggal jatuh tempo harus berada pada periode terpilih.
  if (tanggalJatuhTempo.slice(0, 7) !== periode) {
    throw new Error(
      "Tanggal jatuh tempo harus sesuai dengan periode tagihan."
    );
  }

  // Mengambil seluruh santri aktif.
  const { data: daftarSantri, error: errorSantri } =
    await supabase
      .from("santri")
      .select("id")
      .eq("status", "Aktif");

  if (errorSantri) throw errorSantri;

  if (!daftarSantri || daftarSantri.length === 0) {
    return {
      jumlahDibuat: 0,
      jumlahDilewati: 0,
      pesan: "Belum ada santri aktif yang dapat ditagih.",
    };
  }

  // Mengambil tagihan SPP yang sudah ada pada periode tersebut.
  const { data: tagihanLama, error: errorTagihan } =
    await supabase
      .from("tagihan")
      .select("santri_id")
      .eq("jenis_tagihan", "SPP")
      .eq("periode", periode);

  if (errorTagihan) throw errorTagihan;

  // Menyimpan ID santri yang sudah memiliki tagihan.
  const santriSudahDitagih = new Set(
    (tagihanLama || []).map((item) => item.santri_id)
  );

  // Memisahkan santri yang belum memiliki tagihan.
  const santriBelumDitagih = daftarSantri.filter(
    (item) => !santriSudahDitagih.has(item.id)
  );

  if (santriBelumDitagih.length === 0) {
    return {
      jumlahDibuat: 0,
      jumlahDilewati: daftarSantri.length,
      pesan:
        "Seluruh santri aktif sudah memiliki tagihan SPP periode ini.",
    };
  }

  // Menyiapkan data tagihan baru.
  const dataTagihanBaru = santriBelumDitagih.map((item) => ({
    santri_id: item.id,
    jenis_tagihan: "SPP",
    periode,
    jumlah: 150000,
    tanggal_jatuh_tempo: tanggalJatuhTempo,
    status: "Belum Dibayar",
  }));

  // Menyimpan tagihan ke Supabase.
  const { data, error } = await supabase
    .from("tagihan")
    .insert(dataTagihanBaru)
    .select();

  // Menangani kemungkinan tagihan ganda akibat proses bersamaan.
  if (error) {
    if (error.code === "23505") {
      throw new Error(
        "Sebagian tagihan sudah dibuat oleh proses lain. Silakan refresh data dan periksa kembali."
      );
    }

    throw error;
  }

  const jumlahDibuat = data?.length || 0;

  return {
    jumlahDibuat,
    jumlahDilewati: daftarSantri.length - jumlahDibuat,
    pesan: `${jumlahDibuat} tagihan SPP berhasil dibuat.`,
  };
}