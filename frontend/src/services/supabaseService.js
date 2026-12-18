import { supabase } from "../config/supabase";

// Menguji koneksi frontend ke tabel konten.
export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from("konten")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Koneksi Supabase gagal:", error.message);
    return {
      success: false,
      message: error.message,
    };
  }

  return {
    success: true,
    message: "Frontend berhasil terhubung ke Supabase!",
    data,
  };
}