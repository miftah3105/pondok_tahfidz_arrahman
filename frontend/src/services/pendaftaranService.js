import { supabase } from "../config/supabase";

// Mengambil seluruh data pendaftaran.
export async function getAllPendaftaran() {
  const { data, error } = await supabase
    .from("pendaftaran")
    .select(`
      id,
      wali_id,
      nama_santri,
      jenis_kelamin,
      tempat_lahir,
      tanggal_lahir,
      sekolah,
      alamat,
      program,
      nama_wali,
      hubungan_wali,
      no_hp_wali,
      email_wali,
      status,
      catatan_admin,
      didaftarkan_pada
    `)
    .order("didaftarkan_pada", { ascending: false });

  if (error) throw error;

  return data || [];
}

// Mengambil detail satu pendaftaran berdasarkan ID.
export async function getPendaftaranById(id) {
  const { data, error } = await supabase
    .from("pendaftaran")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

// Memproses penerimaan calon santri melalui RPC.
export async function terimaPendaftaran(id, catatanAdmin = "") {
  const { data, error } = await supabase.rpc(
    "terima_pendaftaran",
    {
      p_pendaftaran_id: id,
      p_catatan_admin: catatanAdmin,
    }
  );

  if (error) throw error;

  return data;
}

// Memproses penolakan calon santri melalui RPC.
export async function tolakPendaftaran(id, catatanAdmin = "") {
  const { data, error } = await supabase.rpc(
    "tolak_pendaftaran",
    {
      p_pendaftaran_id: id,
      p_catatan_admin: catatanAdmin,
    }
  );

  if (error) throw error;

  return data;
}