import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Heart,
  Target,
  Sparkles,
  ShieldCheck,
  Users,
  Check,
} from "lucide-react";

import { getKontenPublik } from "../../services/kontenService";
import "./ProfilPage.css";

const visi = "Menjadi Lembaga Tahfidz berkompeten dan berakhlakul karimah.";

const misi = [
  "Menjadikan Al-Qur'an sebagai bagian yang tak terpisahkan dalam aktivitas.",
  "Mewujudkan santri yang taat beribadah.",
  "Mewujudkan santri yang disiplin dan berkarakter Qur'ani.",
  "Meningkatkan kemampuan santri dalam membaca Al-Qur'an dengan tartil.",
  "Menjadikan muraja'ah sebagai kunci penghafal Al-Qur'an.",
];

function ProfilPage() {
  const [dataProfil, setDataProfil] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function ambilDataProfil() {
      try {
        const data = await getKontenPublik("Profil");
        setDataProfil(data);
      } catch (err) {
        console.error("Gagal mengambil profil:", err);
        setError("Informasi tambahan profil belum dapat dimuat.");
      } finally {
        setLoading(false);
      }
    }

    ambilDataProfil();
  }, []);

  const kontenTentang = dataProfil.filter((item) =>
    item.judul?.toLowerCase().includes("tentang")
  );

  const kontenTambahan = dataProfil.filter(
    (item) => !item.judul?.toLowerCase().includes("tentang")
  );

  return (
    <div className="profil-page">

      {/* HERO */}
      <section className="profil-hero public-hero">
        <div className="profil-container">
          <span className="profil-label">Profil pondok</span>

          <h1>
            Mendampingi generasi yang dekat dengan Al-Qur'an
          </h1>

          <p>
            Pondok Tahfidz Ar-Rahman hadir sebagai ruang belajar yang
            menyeimbangkan hafalan, pemahaman, dan pembentukan adab.
          </p>
        </div>
      </section>

      {/* TENTANG PONDOK */}
      <section className="profil-about">
        <div className="profil-container profil-about-grid">

          <div className="profil-about-visual">
            <div className="profil-about-image">
              <img
                src="/images/08-kebersamaan-santri.jpeg"
                alt="Santri dan pengajar Rumah Tahfidz Ar-Rahman berfoto bersama"
                loading="eager"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />

              <div className="profil-image-placeholder">
                <BookOpen size={48} />
                <span>Pondok Tahfidz Ar-Rahman</span>
              </div>
            </div>

            <div className="profil-about-caption">
              <div className="profil-about-caption-icon">
                <Users size={19} />
              </div>
              <div>
                <span>Kebersamaan santri</span>
                <strong>Tumbuh dalam suasana yang hangat</strong>
              </div>
            </div>
          </div>

          <div className="profil-about-text">
            <span className="profil-label">SIAPA KAMI?</span>

            <h2>
              Bertumbuh Bersama
              <span> Al-Qur'an</span>
            </h2>

            <p>
              Rumah Tahfidz Ar-Rahman menjadi ruang belajar Al-Qur'an
              yang hangat bagi anak-anak untuk bertumbuh, membangun
              kebiasaan baik, dan mengenal nilai-nilai Islam.
            </p>

            <p>
              Dengan bimbingan pengajar, santri belajar membaca dan
              menghafal secara bertahap, menjaga muraja'ah, serta
              menerapkan adab dalam keseharian.
            </p>

            <div className="profil-about-highlights">
              <div className="profil-about-highlight">
                <span><BookOpen size={18} /></span>
                <div>
                  <strong>Belajar bertahap</strong>
                  <small>Bacaan dan hafalan dibina sesuai proses santri.</small>
                </div>
              </div>
              <div className="profil-about-highlight">
                <span><Heart size={18} /></span>
                <div>
                  <strong>Suasana suportif</strong>
                  <small>Tumbuh bersama dalam lingkungan yang saling menguatkan.</small>
                </div>
              </div>
              <div className="profil-about-highlight">
                <span><Check size={18} /></span>
                <div>
                  <strong>Adab dalam keseharian</strong>
                  <small>Nilai Qur'ani menjadi bagian dari proses belajar.</small>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* VISI DAN MISI */}
      <section className="profil-visi-misi">
        <div className="profil-container">

          <div className="profil-section-heading profil-visi-heading">
            <div className="profil-visi-heading-copy">
              <span className="profil-label">ARAH DAN TUJUAN</span>
              <h2>Visi dan Misi Pondok</h2>
            </div>
            <p>
              Landasan kami dalam membentuk generasi penghafal
              Al-Qur'an yang berkompeten dan berakhlak mulia.
            </p>
          </div>

          <div className="profil-visi-grid">

            <div className="profil-visi-card">
              <div className="profil-icon">
                <Target size={27} />
              </div>

              <span className="profil-card-label">VISI KAMI</span>

              <h3>{visi}</h3>
            </div>

            <div className="profil-misi-card">
              <div className="profil-icon">
                <ShieldCheck size={27} />
              </div>

              <span className="profil-card-label">MISI KAMI</span>

              <h3>Langkah Kami Mewujudkan Visi</h3>

              <div className="profil-misi-list">
                {misi.map((item, index) => (
                  <div className="profil-misi-item" key={index}>
                    <span><Check size={14} strokeWidth={2.5} /></span>
                    <p>{item}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="profil-motto">
            <Sparkles size={22} />
            <div>
              <span>MOTTO KAMI</span>
              <h3>
                "Muraja'ah Kunci Sukses Penghafal Al-Qur'an."
              </h3>
            </div>
          </div>

        </div>
      </section>

      {/* KONTEN TAMBAHAN DARI ADMIN */}
      {(loading || error || kontenTentang.length > 0 || kontenTambahan.length > 0) && (
        <section className="profil-konten-admin">
          <div className="profil-container">

            {loading && (
              <div className="profil-loading">
                Memuat informasi tambahan...
              </div>
            )}

            {error && (
              <div className="profil-error">{error}</div>
            )}

            {kontenTentang.map((item) => (
              <article className="profil-admin-card" key={item.id}>
                {item.alamat_gambar && (
                  <img
                    src={item.alamat_gambar}
                    alt={item.judul}
                    loading="lazy"
                  />
                )}

                <div>
                  <span className="profil-label">
                    INFORMASI TAMBAHAN
                  </span>

                  <h2>{item.judul}</h2>
                  <p>{item.isi_konten}</p>
                </div>
              </article>
            ))}

            {kontenTambahan.map((item) => (
              <article className="profil-admin-card" key={item.id}>
                {item.alamat_gambar && (
                  <img
                    src={item.alamat_gambar}
                    alt={item.judul}
                    loading="lazy"
                  />
                )}

                <div>
                  <h2>{item.judul}</h2>
                  <p>{item.isi_konten}</p>
                </div>
              </article>
            ))}

          </div>
        </section>
      )}

      {/* CTA */}
      <section className="profil-cta">
        <div className="profil-container">
          <span className="profil-label">MARI BERGABUNG</span>

          <h2>
            Bersama Membangun
            <br />
            Generasi Qur'ani
          </h2>

          <p>
            Mari menjadi bagian dari perjalanan mencetak
            generasi yang cinta Al-Qur'an.
          </p>

          <Link to="/login" className="profil-cta-button">
            Daftar Sekarang
          </Link>
        </div>
      </section>

    </div>
  );
}

export default ProfilPage;
