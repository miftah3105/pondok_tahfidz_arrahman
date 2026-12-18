
/*
 * Komponen untuk menampilkan ajakan pendaftaran
 * pada halaman Beranda.
 */

// Mengimpor Link untuk menuju halaman pendaftaran.
import { Link } from 'react-router-dom';

// Mengimpor ikon panah dari Lucide React.
import { ArrowRight } from 'lucide-react';

// Mengimpor CSS khusus bagian ajakan pendaftaran.
import './HomeCTA.css';

// Komponen ajakan pendaftaran.
function HomeCTA() {
  return (
    <section className="home-cta">

      {/* Membatasi lebar konten CTA. */}
      <div className="cta-container">

        {/* Konten utama ajakan pendaftaran. */}
        <div className="cta-content">

          {/* Label kecil di atas judul. */}
          <span className="cta-label">
            Pendaftaran Santri
          </span>

          {/* Judul ajakan pendaftaran. */}
          <h2>
            Mulai Perjalanan
            <span> Menghafal Al-Qur’an</span>
            Bersama Kami
          </h2>

          {/* Deskripsi singkat ajakan pendaftaran. */}
          <p>
            Bergabunglah bersama Pondok Tahfidz Ar-Rahman
            untuk belajar Al-Qur’an, menjaga hafalan,
            dan membentuk akhlak mulia.
          </p>

          {/* Tombol menuju halaman pendaftaran. */}
          <Link to="/pendaftaran" className="cta-button">
            Daftar Sekarang
            <ArrowRight size={18} />
          </Link>

        </div>
      </div>
    </section>
  );
}

// Mengekspor komponen agar dapat digunakan di HomePage.jsx.
export default HomeCTA;
