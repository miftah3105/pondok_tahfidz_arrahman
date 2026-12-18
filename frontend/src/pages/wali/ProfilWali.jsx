import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";

import {
  ambilDataWali,
  perbaruiProfilWali,
} from "../../services/waliSantriService";
import { supabase } from "../../config/supabase";

import "./ProfilWali.css";

function ProfilWali() {
  const { akun, user } = useAuth();
  const fotoProfil = user?.user_metadata?.avatar_url;
  const namaProfil =
    user?.user_metadata?.nama_lengkap?.trim() ||
    akun?.nama_lengkap?.trim() ||
    "Wali Santri";
  const emailProfil = akun?.email || user?.email || "";

  const [wali, setWali] = useState(null);
  const [namaLengkap, setNamaLengkap] = useState(namaProfil);
  const [nomorTelepon, setNomorTelepon] = useState("");
  const [alamat, setAlamat] = useState("");

  const [loading, setLoading] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState("");
  const [jenisPesan, setJenisPesan] = useState("");

  useEffect(() => {
    muatProfil();
  }, []);

  async function muatProfil() {
    try {
      setLoading(true);

      const dataWali = await ambilDataWali();

      setWali(dataWali);
      setNamaLengkap(namaProfil);
      setNomorTelepon(dataWali.nomor_telepon || "");
      setAlamat(dataWali.alamat || "");
    } catch (error) {
      console.error("Gagal mengambil profil:", error);

      setPesan(error.message || "Gagal mengambil data profil.");
      setJenisPesan("error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSimpan(e) {
    e.preventDefault();

    setPesan("");
    setJenisPesan("");

    if (!namaLengkap.trim()) {
      setPesan("Nama lengkap wajib diisi.");
      setJenisPesan("error");
      return;
    }

    if (!nomorTelepon.trim()) {
      setPesan("Nomor telepon wajib diisi.");
      setJenisPesan("error");
      return;
    }

    if (!alamat.trim()) {
      setPesan("Alamat wajib diisi.");
      setJenisPesan("error");
      return;
    }

    try {
      setMenyimpan(true);

      const dataTerbaru = await perbaruiProfilWali(wali.id, {
        nomor_telepon: nomorTelepon.trim(),
        alamat: alamat.trim(),
      });

      const { error: namaError } = await supabase.auth.updateUser({
        data: { nama_lengkap: namaLengkap.trim() },
      });

      if (namaError) throw namaError;

      setWali(dataTerbaru);

      setPesan("Profil berhasil diperbarui.");
      setJenisPesan("success");
    } catch (error) {
      console.error("Gagal memperbarui profil:", error);

      setPesan(error.message || "Gagal memperbarui profil.");
      setJenisPesan("error");
    } finally {
      setMenyimpan(false);
    }
  }

  if (loading) {
    return (
      <div className="profil-wali-loading">
        Memuat profil...
      </div>
    );
  }

  if (!wali) {
    return (
      <div className="profil-wali-error">
        <h3>Profil Tidak Ditemukan</h3>
        <p>{pesan || "Data profil wali belum tersedia."}</p>
        <button onClick={muatProfil}>Coba Lagi</button>
      </div>
    );
  }

  return (
    <div className="profil-wali-page">
      {/* HEADER */}
      <div className="profil-wali-heading">
        <span>PORTAL WALI SANTRI</span>
        <h1>Profil Saya</h1>
        <p>
          Lihat dan perbarui informasi profil wali santri.
        </p>
      </div>

      {/* INFORMASI AKUN */}
      <div className="profil-wali-card">
        <div className="profil-wali-card-heading">
          <div className="profil-wali-avatar">
            {fotoProfil ? (
              <img src={fotoProfil} alt={`Foto profil ${namaProfil}`} />
            ) : (
              namaProfil.charAt(0).toUpperCase() || "W"
            )}
          </div>

          <div>
            <h2>{namaProfil}</h2>
            <span>Wali Santri</span>
          </div>
        </div>

        <div className="profil-wali-divider"></div>

        {/* FORM PROFIL */}
        <form onSubmit={handleSimpan}>
          <h3>Informasi Akun</h3>

          <div className="profil-wali-form-group">
            <label>Nama Lengkap</label>
            <input
              type="text"
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              autoComplete="name"
              maxLength={120}
              placeholder="Masukkan nama lengkap"
              required
            />
            <small>Nama ini digunakan pada tampilan akun dan pendaftaran santri.</small>
          </div>

          <div className="profil-wali-form-group">
            <label>Email</label>
            <input
              type="email"
              value={emailProfil}
              readOnly
            />
            <small>Email digunakan untuk masuk. Hubungi administrator jika perlu menggantinya.</small>
          </div>

          <div className="profil-wali-form-group">
            <label>Nomor Telepon</label>
            <input
              type="tel"
              placeholder="Masukkan nomor telepon"
              value={nomorTelepon}
              autoComplete="tel"
              inputMode="tel"
              maxLength={20}
              required
              onChange={(e) => setNomorTelepon(e.target.value)}
            />
          </div>

          <div className="profil-wali-form-group profil-wali-form-group-full">
            <label>Alamat</label>
            <textarea
              rows="4"
              placeholder="Masukkan alamat lengkap"
              value={alamat}
              autoComplete="street-address"
              minLength={5}
              maxLength={500}
              required
              onChange={(e) => setAlamat(e.target.value)}
            />
          </div>

          {pesan && (
            <div className={`profil-wali-pesan ${jenisPesan}`}>
              {pesan}
            </div>
          )}

          <div className="profil-wali-actions">
            <button
              type="submit"
              disabled={menyimpan}
            >
              {menyimpan ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>

      {/* INFORMASI */}
      <div className="profil-wali-information">
        <strong>Keamanan Akun</strong>
        <p>
          Jaga kerahasiaan akun Anda. Jangan membagikan kata sandi
          kepada orang lain. Jika membutuhkan bantuan terkait akun,
          silakan hubungi administrator pondok.
        </p>
      </div>
    </div>
  );
}

export default ProfilWali;
