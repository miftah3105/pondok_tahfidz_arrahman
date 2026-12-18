import { supabase } from "../config/supabase";

// Mengambil jumlah data dari tabel Supabase.
async function getCount(table, filters = []) {
  let query = supabase
    .from(table)
    .select("*", { count: "exact", head: true });

  filters.forEach(([column, operator, value]) => {
    query = query.filter(column, operator, value);
  });

  const { count, error } = await query;

  if (error) {
    throw error;
  }

  return count ?? 0;
}

// Mengambil seluruh statistik dashboard admin.
export async function getAdminStatistics() {
  const [
    totalSantri,
    totalPendaftaran,
    tagihanBelumDibayar,
    transaksiPending,
  ] = await Promise.all([
    getCount("santri", [
      ["status", "eq", "Aktif"],
    ]),

    getCount("pendaftaran"),

    getCount("tagihan", [
      ["status", "eq", "Belum Dibayar"],
    ]),

    getCount("transaksi", [
      ["status", "eq", "Pending"],
    ]),
  ]);

  return {
    totalSantri,
    totalPendaftaran,
    tagihanBelumDibayar,
    transaksiPending,
  };
}