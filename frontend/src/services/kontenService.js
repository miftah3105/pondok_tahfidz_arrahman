import { supabase } from "../config/supabase";

// ==========================================
// MENGAMBIL SELURUH KONTEN
// ==========================================
export async function getAllKonten() {
  const { data, error } = await supabase
    .from("konten")
    .select("*")
    .order("dibuat_pada", { ascending: false });

  if (error) throw error;

  return data || [];
}

// ==========================================
// MENGAMBIL KONTEN BERDASARKAN ID
// ==========================================
export async function getKontenById(id) {
  const { data, error } = await supabase
    .from("konten")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

// ==========================================
// MENAMBAHKAN KONTEN BARU
// ==========================================
export async function tambahKonten(dataKonten) {
  const { data, error } = await supabase
    .from("konten")
    .insert({
      judul: dataKonten.judul.trim(),
      jenis_konten: dataKonten.jenis_konten,
      isi_konten: dataKonten.isi_konten.trim(),
      alamat_gambar: dataKonten.alamat_gambar || null,
      status_publikasi: dataKonten.status_publikasi,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// ==========================================
// MEMPERBARUI KONTEN
// ==========================================
export async function updateKonten(id, dataKonten) {
  const { data, error } = await supabase
    .from("konten")
    .update({
      judul: dataKonten.judul.trim(),
      jenis_konten: dataKonten.jenis_konten,
      isi_konten: dataKonten.isi_konten.trim(),
      alamat_gambar: dataKonten.alamat_gambar || null,
      status_publikasi: dataKonten.status_publikasi,
      diperbarui_pada: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// ==========================================
// MENGHAPUS KONTEN
// ==========================================
export async function hapusKonten(id) {
  const { error } = await supabase
    .from("konten")
    .delete()
    .eq("id", id);

  if (error) throw error;

  return true;
}

// ==========================================
// UPLOAD GAMBAR KE SUPABASE STORAGE
// ==========================================
export async function uploadGambarKonten(file) {
  if (!file) {
    throw new Error("Pilih gambar terlebih dahulu.");
  }

  const formatDiizinkan = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!formatDiizinkan.includes(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, atau WEBP.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const ekstensiBerdasarkanTipe = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const ekstensi = ekstensiBerdasarkanTipe[file.type];

  const namaFile = `${crypto.randomUUID()}.${ekstensi}`;

  const { error } = await supabase.storage
    .from("galeri-pondok")
    .upload(namaFile, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("galeri-pondok")
    .getPublicUrl(namaFile);

  return data.publicUrl;
}

// ==========================================
// MENGAMBIL KONTEN YANG SUDAH DIPUBLIKASIKAN
// ==========================================
export async function getKontenPublik(jenisKonten = null) {
  let query = supabase
    .from("konten")
    .select("*")
    .eq("status_publikasi", true)
    .order("dibuat_pada", { ascending: false });

  if (jenisKonten) {
    query = query.eq("jenis_konten", jenisKonten);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data || [];
}