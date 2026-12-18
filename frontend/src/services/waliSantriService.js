import { supabase } from "../config/supabase";

const BUCKET_FOTO_PROFIL = "galeri-pondok";

// ==========================================
// 1. MENGAMBIL DATA WALI YANG LOGIN
// ==========================================
export async function ambilDataWali() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error("Pengguna belum login. Silakan login kembali.");
  }

  const { data, error } = await supabase
    .from("wali_santri")
    .select(`
      id,
      akun_id,
      nomor_telepon,
      alamat
    `)
    .eq("akun_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Error mengambil data wali:", error);
    throw new Error("Terjadi kesalahan saat mengambil profil wali.");
  }

  if (!data) {
    throw new Error(
      "Profil wali belum tersedia. Silakan hubungi administrator untuk menyelesaikan pengaturan akun."
    );
  }

  return data;
}

// ==========================================
// 2. MENGAMBIL DATA SANTRI MILIK WALI
// ==========================================
export async function ambilDataSantriWali(waliId) {
  if (!waliId) {
    throw new Error("ID wali tidak ditemukan.");
  }

  const { data, error } = await supabase
    .from("santri")
    .select(`
      id,
      nama_santri,
      program,
      status,
      tanggal_bergabung
    `)
    .eq("wali_id", waliId)
    .order("tanggal_bergabung", {
      ascending: false,
    });

  if (error) {
    console.error("Error mengambil data santri:", error);
    throw error;
  }

  return data || [];
}

// ==========================================
// 3. MENGAMBIL TAGIHAN MILIK WALI
// ==========================================
export async function ambilTagihanWali(waliId) {
  if (!waliId) {
    throw new Error("ID wali tidak ditemukan.");
  }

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
      santri!inner (
        nama_santri,
        wali_id
      )
    `)
    .eq("santri.wali_id", waliId)
    .order("dibuat_pada", {
      ascending: false,
    });

  if (error) {
    console.error("Error mengambil tagihan:", error);
    throw error;
  }

  return data || [];
}

// ==========================================
// 4. MENGAMBIL RIWAYAT TRANSAKSI MILIK WALI
// ==========================================
export async function ambilRiwayatPembayaranWali(waliId) {
  if (!waliId) {
    throw new Error("ID wali tidak ditemukan.");
  }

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
      tagihan!inner (
        jenis_tagihan,
        periode,
        santri!inner (
          nama_santri,
          wali_id
        )
      )
    `)
    .eq("tagihan.santri.wali_id", waliId)
    .order("dibayar_pada", {
      ascending: false,
    });

  if (error) {
    console.error("Error mengambil riwayat pembayaran:", error);
    throw error;
  }

  return data || [];
}

// ==========================================
// 5. MEMPERBARUI PROFIL WALI
// ==========================================
export async function perbaruiProfilWali(waliId, dataProfil) {
  const { data, error } = await supabase
    .from("wali_santri")
    .update({
      nomor_telepon: dataProfil.nomor_telepon,
      alamat: dataProfil.alamat,
    })
    .eq("id", waliId)
    .select()
    .single();

  if (error) {
    console.error("Error memperbarui profil wali:", error);
    throw error;
  }

  return data;
}

// ==========================================
// 6. MENGUNGGAH FOTO PROFIL WALI
// ==========================================
export async function uploadFotoProfilWali(file, userId, fotoLama = "") {
  if (!file || !userId) {
    throw new Error("Pilih foto profil terlebih dahulu.");
  }

  const tipeDiizinkan = ["image/jpeg", "image/png", "image/webp"];
  if (!tipeDiizinkan.includes(file.type)) {
    throw new Error("Foto harus berformat JPG, PNG, atau WEBP.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }

  const ekstensi = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  }[file.type];
  const pathFoto = `profil-wali/${userId}/${crypto.randomUUID()}.${ekstensi}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_FOTO_PROFIL)
    .upload(pathFoto, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    const pesan = uploadError.message?.toLowerCase() || "";
    if (pesan.includes("row-level security") || pesan.includes("permission")) {
      throw new Error("Penyimpanan belum mengizinkan akun wali mengunggah foto. Hubungi administrator pondok.");
    }
    throw uploadError;
  }

  const { data: urlFoto } = supabase.storage
    .from(BUCKET_FOTO_PROFIL)
    .getPublicUrl(pathFoto);
  const alamatFoto = `${urlFoto.publicUrl}?v=${Date.now()}`;

  const { error: metadataError } = await supabase.auth.updateUser({
    data: { avatar_url: alamatFoto },
  });

  if (metadataError) {
    await supabase.storage.from(BUCKET_FOTO_PROFIL).remove([pathFoto]);
    throw metadataError;
  }

  const awalanPublicUrl = `/storage/v1/object/public/${BUCKET_FOTO_PROFIL}/`;
  const bagianPathLama = fotoLama.split(awalanPublicUrl)[1]?.split("?")[0];

  if (bagianPathLama) {
    let pathLama = bagianPathLama;
    try {
      pathLama = decodeURIComponent(bagianPathLama);
    } catch {
      // URL lama tetap bisa dibersihkan dengan path yang belum didekode.
    }

    if (pathLama.startsWith(`profil-wali/${userId}/`)) {
      await supabase.storage.from(BUCKET_FOTO_PROFIL).remove([pathLama]);
    }
  }

  return alamatFoto;
}
