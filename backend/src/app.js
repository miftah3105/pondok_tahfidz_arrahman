const express = require("express");
const cors = require("cors");
require("dotenv").config();

const supabase = require("./config/supabase");

const app = express();
const PORT = process.env.PORT || 5000;

// Mengizinkan frontend mengakses backend.
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

// Membaca request dalam format JSON.
app.use(express.json());

// Mengecek apakah backend berjalan.
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend Pondok Tahfidz Ar-Rahman berjalan.",
  });
});

// Mengecek koneksi backend ke database Supabase.
app.get("/api/db-check", async (req, res) => {
  const { error } = await supabase
    .from("akun")
    .select("id")
    .limit(1);

  if (error) {
    return res.status(500).json({
      success: false,
      message: "Koneksi database gagal.",
      error: error.message,
    });
  }

  res.status(200).json({
    success: true,
    message: "Backend berhasil terhubung ke database Supabase.",
  });
});

// Menjalankan server.
app.listen(PORT, () => {
  console.log(`Backend berjalan di http://localhost:${PORT}`);
});