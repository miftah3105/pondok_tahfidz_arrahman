import { supabase } from "../config/supabase";

// Mengambil seluruh data santri.
export async function getAllSantri() {
  const { data, error } = await supabase
    .from("santri")
    .select(`
      id,
      wali_id,
      pendaftaran_id,
      nama_santri,
      program,
      status,
      tanggal_bergabung
    `)
    .order("tanggal_bergabung", { ascending: false });

  if (error) {
    throw error;
  }

  return data || [];
}

// Mengambil detail santri berdasarkan ID.
export async function getSantriById(id) {
  const { data, error } = await supabase
    .from("santri")
    .select(`
      id,
      wali_id,
      pendaftaran_id,
      nama_santri,
      program,
      status,
      tanggal_bergabung
    `)
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

// Memperbarui informasi santri.
export async function updateSantri(id, dataSantri) {
  const { data, error } = await supabase
    .from("santri")
    .update({
      nama_santri: dataSantri.nama_santri,
      program: dataSantri.program,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

// Memperbarui status santri.
export async function updateSantriStatus(id, status) {
  const daftarStatus = [
    "Menunggu Administrasi",
    "Aktif",
    "Nonaktif",
  ];

  if (!daftarStatus.includes(status)) {
    throw new Error("Status santri tidak valid.");
  }

  const { data, error } = await supabase
    .from("santri")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}