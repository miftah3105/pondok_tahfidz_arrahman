const { createClient } = require('@supabase/supabase-js');

// Mengambil konfigurasi Supabase dari environment variables.
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

// Memastikan konfigurasi tersedia.
if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error('Konfigurasi Supabase belum lengkap.');
}

// Membuat koneksi Supabase untuk backend.
const supabase = createClient(supabaseUrl, supabaseSecretKey);

module.exports = supabase;