import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardCheck,
  GraduationCap,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { supabase } from "../../config/supabase";
import { useAuth } from "../../contexts/AuthContext";
import { ambilDataWali } from "../../services/waliSantriService";

import "./PendaftaranSantriWali.css";

const LANGKAH = [
  { nomor: 1, judul: "Data calon santri" },
  { nomor: 2, judul: "Program dan wali" },
  { nomor: 3, judul: "Periksa data" },
];

const DATA_AWAL = {
  namaSantri: "",
  jenisKelamin: "",
  tempatLahir: "",
  tanggalLahir: "",
  sekolah: "",
  alamatSantri: "",
  program: "",
  hubunganWali: "",
  nomorTelepon: "",
};

function PendaftaranSantriWali() {
  const { akun, user } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef(null);

  const [wali, setWali] = useState(null);
  const [emailWali, setEmailWali] = useState(akun?.email || "");
  const [namaWali, setNamaWali] = useState(
    user?.user_metadata?.nama_lengkap || akun?.nama_lengkap || ""
  );
  const [formData, setFormData] = useState(DATA_AWAL);
  const [langkahAktif, setLangkahAktif] = useState(1);
  const [memuatProfil, setMemuatProfil] = useState(true);
  const [mengirim, setMengirim] = useState(false);
  const [pesanError, setPesanError] = useState("");
  const [berhasil, setBerhasil] = useState(false);

  useEffect(() => {
    let masihAktif = true;

    async function muatProfil() {
      setMemuatProfil(true);
      setPesanError("");

      try {
        const [dataWali, hasilAuth] = await Promise.all([
          ambilDataWali(),
          supabase.auth.getUser(),
        ]);

        if (hasilAuth.error) throw hasilAuth.error;
        if (!hasilAuth.data.user) {
          throw new Error("Sesi login berakhir. Silakan login kembali.");
        }

        if (!masihAktif) return;

        setWali(dataWali);
        setNamaWali(
          user?.user_metadata?.nama_lengkap || akun?.nama_lengkap || ""
        );
        setEmailWali(akun?.email || hasilAuth.data.user.email || "");
        setFormData((dataSebelumnya) => ({
          ...dataSebelumnya,
          nomorTelepon: dataWali.nomor_telepon || "",
        }));
      } catch (error) {
        if (masihAktif) {
          setPesanError(
            error.message || "Profil wali belum dapat dimuat. Coba muat ulang halaman."
          );
        }
      } finally {
        if (masihAktif) setMemuatProfil(false);
      }
    }

    muatProfil();
    return () => {
      masihAktif = false;
    };
  }, [akun?.email, akun?.nama_lengkap, user?.user_metadata?.nama_lengkap]);

  function perbaruiField(event) {
    const { name, value } = event.target;
    setFormData((dataSebelumnya) => ({ ...dataSebelumnya, [name]: value }));
    setPesanError("");
  }

  function lanjutkan(event) {
    event.preventDefault();
    if (!formRef.current?.reportValidity()) return;
    setPesanError("");
    setLangkahAktif((langkah) => Math.min(langkah + 1, 3));
  }

  function kembali() {
    setPesanError("");
    setLangkahAktif((langkah) => Math.max(langkah - 1, 1));
  }

  async function kirimPendaftaran(event) {
    event.preventDefault();
    if (mengirim || !wali) return;

    setMengirim(true);
    setPesanError("");

    try {
      const namaSantriBersih = formData.namaSantri.trim();
      const { data: pendaftaranSebelumnya, error: cekError } = await supabase
        .from("pendaftaran")
        .select("id, status")
        .eq("wali_id", wali.id)
        .eq("nama_santri", namaSantriBersih)
        .limit(1)
        .maybeSingle();

      if (cekError) throw cekError;
      if (
        pendaftaranSebelumnya &&
        String(pendaftaranSebelumnya.status || "").toLowerCase() !== "ditolak"
      ) {
        throw new Error(
          "Pendaftaran dengan nama tersebut sudah tercatat. Periksa statusnya melalui pihak pondok."
        );
      }

      const { error: simpanError } = await supabase.from("pendaftaran").insert({
        wali_id: wali.id,
        nama_santri: namaSantriBersih,
        jenis_kelamin: formData.jenisKelamin,
        tempat_lahir: formData.tempatLahir.trim(),
        tanggal_lahir: formData.tanggalLahir,
        sekolah: formData.sekolah.trim(),
        alamat: formData.alamatSantri.trim(),
        program: formData.program,
        status: "Menunggu",
        nama_wali: namaWali.trim(),
        hubungan_wali: formData.hubunganWali,
        no_hp_wali: formData.nomorTelepon.trim(),
        email_wali: emailWali.trim().toLowerCase(),
      });

      if (simpanError) throw simpanError;
      setBerhasil(true);
    } catch (error) {
      console.error("Gagal mengirim pendaftaran santri:", error);
      setPesanError(
        error.message || "Pendaftaran belum berhasil dikirim. Silakan coba kembali."
      );
    } finally {
      setMengirim(false);
    }
  }

  if (memuatProfil) {
    return (
      <div className="wali-registration-state" role="status">
        <span className="wali-registration-spinner" aria-hidden="true" />
        <h2>Menyiapkan formulir</h2>
        <p>Memuat informasi akun wali Anda.</p>
      </div>
    );
  }

  if (pesanError && !wali) {
    return (
      <div className="wali-registration-state wali-registration-state-error" role="alert">
        <ShieldCheck size={28} aria-hidden="true" />
        <h2>Formulir belum dapat dibuka</h2>
        <p>{pesanError}</p>
        <button type="button" className="wali-registration-button" onClick={() => window.location.reload()}>
          Muat ulang halaman
        </button>
      </div>
    );
  }

  if (berhasil) {
    return (
      <div className="wali-registration-success">
        <div className="wali-registration-success-icon"><Check size={28} aria-hidden="true" /></div>
        <span className="wali-registration-eyebrow">PENDAFTARAN TERKIRIM</span>
        <h2>Data calon santri sudah kami terima</h2>
        <p>
          Pendaftaran <strong>{formData.namaSantri.trim()}</strong> tercatat dengan status
          <span className="wali-registration-pending"> Menunggu</span>. Admin pondok akan
          memeriksa data dan menghubungi Anda melalui nomor yang dicantumkan.
        </p>
        <div className="wali-registration-success-actions">
          <Link to="/wali" className="wali-registration-button">Kembali ke dashboard</Link>
          <button
            type="button"
            className="wali-registration-button wali-registration-button-secondary"
            onClick={() => {
              setFormData({ ...DATA_AWAL, nomorTelepon: wali?.nomor_telepon || "" });
              setLangkahAktif(1);
              setBerhasil(false);
            }}
          >
            Daftarkan santri lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wali-registration">
      <section className="wali-registration-intro">
        <span className="wali-registration-eyebrow">PENERIMAAN SANTRI</span>
        <h2>Formulir pendaftaran</h2>
        <p>Lengkapi data calon santri. Tim pondok akan meninjau pendaftaran sebelum menghubungi Anda.</p>
        <div className="wali-registration-note">
          <ShieldCheck size={17} aria-hidden="true" />
          <span>Data Anda tersimpan pada akun wali yang sedang login.</span>
        </div>
      </section>

      <div className="wali-registration-stepper" aria-label={`Langkah ${langkahAktif} dari 3`}>
        {LANGKAH.map(({ nomor, judul }, index) => (
          <div
            className={`wali-registration-step${langkahAktif === nomor ? " is-current" : ""}${langkahAktif > nomor ? " is-complete" : ""}`}
            key={nomor}
            aria-current={langkahAktif === nomor ? "step" : undefined}
          >
            <span className="wali-registration-step-number">
              {langkahAktif > nomor ? <Check size={15} aria-hidden="true" /> : nomor}
            </span>
            <span>{judul}</span>
            {index < LANGKAH.length - 1 && <span className="wali-registration-step-line" aria-hidden="true" />}
          </div>
        ))}
      </div>

      <form className="wali-registration-form" ref={formRef} onSubmit={langkahAktif === 3 ? kirimPendaftaran : lanjutkan}>
        {pesanError && (
          <div className="wali-registration-alert" role="alert">
            <span aria-hidden="true">!</span>{pesanError}
          </div>
        )}

        {langkahAktif === 1 && (
          <section className="wali-registration-fields">
            <div className="wali-registration-section-heading">
              <span className="wali-registration-section-icon"><GraduationCap size={19} aria-hidden="true" /></span>
              <div>
                <h3>Data calon santri</h3>
                <p>Gunakan data sesuai dokumen identitas calon santri.</p>
              </div>
            </div>

            <div className="wali-registration-grid">
              <label className="wali-registration-field wali-registration-field-full">
                <span>Nama lengkap calon santri <b>*</b></span>
                <input autoFocus name="namaSantri" value={formData.namaSantri} onChange={perbaruiField} autoComplete="name" placeholder="Contoh: Ahmad Fadhil" required maxLength={120} />
              </label>

              <label className="wali-registration-field">
                <span>Jenis kelamin <b>*</b></span>
                <select name="jenisKelamin" value={formData.jenisKelamin} onChange={perbaruiField} required>
                  <option value="">Pilih jenis kelamin</option>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </label>

              <label className="wali-registration-field">
                <span>Tempat lahir <b>*</b></span>
                <input name="tempatLahir" value={formData.tempatLahir} onChange={perbaruiField} placeholder="Kota kelahiran" required maxLength={80} />
              </label>

              <label className="wali-registration-field">
                <span>Tanggal lahir <b>*</b></span>
                <input type="date" name="tanggalLahir" value={formData.tanggalLahir} onChange={perbaruiField} max={new Date().toISOString().slice(0, 10)} required />
              </label>

              <label className="wali-registration-field">
                <span>Asal sekolah <b>*</b></span>
                <input name="sekolah" value={formData.sekolah} onChange={perbaruiField} placeholder="Nama sekolah saat ini" required maxLength={120} />
              </label>

              <label className="wali-registration-field wali-registration-field-full">
                <span>Alamat calon santri <b>*</b></span>
                <textarea name="alamatSantri" value={formData.alamatSantri} onChange={perbaruiField} placeholder="Jalan, kelurahan, kecamatan, kota/kabupaten" rows={3} required maxLength={500} />
              </label>
            </div>
          </section>
        )}

        {langkahAktif === 2 && (
          <section className="wali-registration-fields">
            <div className="wali-registration-section-heading">
              <span className="wali-registration-section-icon"><UserRound size={19} aria-hidden="true" /></span>
              <div>
                <h3>Program dan informasi wali</h3>
                <p>Pilih program yang diminati dan pastikan informasi kontak dapat dihubungi.</p>
              </div>
            </div>

            <div className="wali-registration-grid">
              <label className="wali-registration-field wali-registration-field-full">
                <span>Program pilihan <b>*</b></span>
                <select name="program" value={formData.program} onChange={perbaruiField} required>
                  <option value="">Pilih program pembelajaran</option>
                  <option value="Tahsin">Tahsin</option>
                  <option value="Tahfidz">Tahfidz</option>
                </select>
                <small>Penempatan dan jadwal akhir akan dikonfirmasi oleh pihak pondok.</small>
              </label>

              <label className="wali-registration-field">
                <span>Nama orang tua / wali <b>*</b></span>
                <input value={namaWali} readOnly aria-readonly="true" />
                <small>Diambil dari profil akun Anda.</small>
              </label>

              <label className="wali-registration-field">
                <span>Hubungan dengan calon santri <b>*</b></span>
                <select name="hubunganWali" value={formData.hubunganWali} onChange={perbaruiField} required>
                  <option value="">Pilih hubungan</option>
                  <option value="Ayah">Ayah</option>
                  <option value="Ibu">Ibu</option>
                  <option value="Wali">Wali</option>
                </select>
              </label>

              <label className="wali-registration-field">
                <span>Nomor WhatsApp aktif <b>*</b></span>
                <input type="tel" name="nomorTelepon" value={formData.nomorTelepon} onChange={perbaruiField} autoComplete="tel" placeholder="Contoh: 081234567890" pattern="[0-9+()\s-]{8,20}" title="Masukkan nomor telepon yang dapat dihubungi." required maxLength={20} />
              </label>

              <label className="wali-registration-field">
                <span>Email akun wali</span>
                <input type="email" value={emailWali} readOnly aria-readonly="true" />
                <small>Konfirmasi juga dapat dikirim ke email akun ini.</small>
              </label>
            </div>
          </section>
        )}

        {langkahAktif === 3 && (
          <section className="wali-registration-fields">
            <div className="wali-registration-section-heading">
              <span className="wali-registration-section-icon"><ClipboardCheck size={19} aria-hidden="true" /></span>
              <div>
                <h3>Periksa kembali pendaftaran</h3>
                <p>Pastikan data sudah benar sebelum dikirim ke pihak pondok.</p>
              </div>
            </div>

            <div className="wali-registration-review">
              <div className="wali-registration-review-group">
                <h4>Calon santri</h4>
                <ReviewRow label="Nama lengkap" value={formData.namaSantri} />
                <ReviewRow label="Jenis kelamin" value={formData.jenisKelamin} />
                <ReviewRow label="Tempat, tanggal lahir" value={`${formData.tempatLahir}, ${formatTanggal(formData.tanggalLahir)}`} />
                <ReviewRow label="Asal sekolah" value={formData.sekolah} />
                <ReviewRow label="Alamat" value={formData.alamatSantri} />
              </div>
              <div className="wali-registration-review-group">
                <h4>Program dan wali</h4>
                <ReviewRow label="Program pilihan" value={formData.program} />
                <ReviewRow label="Nama wali" value={namaWali} />
                <ReviewRow label="Hubungan" value={formData.hubunganWali} />
                <ReviewRow label="Nomor WhatsApp" value={formData.nomorTelepon} />
                <ReviewRow label="Email akun" value={emailWali} />
              </div>
            </div>
            <p className="wali-registration-consent">
              Dengan mengirim formulir ini, Anda menyatakan bahwa informasi yang diberikan benar dan dapat digunakan untuk proses penerimaan santri.
            </p>
          </section>
        )}

        <div className={`wali-registration-form-actions${langkahAktif === 1 ? " is-first-step" : ""}`}>
          {langkahAktif > 1 ? (
            <button type="button" className="wali-registration-button wali-registration-button-secondary" onClick={kembali} disabled={mengirim}>
              <ArrowLeft size={16} aria-hidden="true" /> Kembali
            </button>
          ) : (
            <button type="button" className="wali-registration-back-link" onClick={() => navigate("/wali")}>
              <ArrowLeft size={16} aria-hidden="true" /> Kembali ke dashboard
            </button>
          )}

          {langkahAktif < 3 ? (
            <button type="submit" className="wali-registration-button" disabled={!wali || mengirim}>
              Lanjutkan <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button type="submit" className="wali-registration-button" disabled={!wali || mengirim}>
              {mengirim ? "Mengirim pendaftaran..." : "Kirim pendaftaran"}
              {!mengirim && <ArrowRight size={16} aria-hidden="true" />}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="wali-registration-review-row">
      <span>{label}</span>
      <strong>{value || "-"}</strong>
    </div>
  );
}

function formatTanggal(tanggal) {
  if (!tanggal) return "-";
  const [tahun, bulan, hari] = tanggal.split("-").map(Number);
  const tanggalLokal = new Date(tahun, bulan - 1, hari);
  return tanggalLokal.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default PendaftaranSantriWali;
