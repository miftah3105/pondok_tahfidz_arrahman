/*
 * Komponen untuk memperkenalkan Pondok Tahfidz Ar-Rahman
 * secara singkat pada halaman beranda.
 */

// Mengimpor Link untuk mengarahkan pengunjung ke halaman profil.
import { Link } from 'react-router-dom';

// Mengimpor ikon panah dari Lucide React.
import { ArrowRight } from 'lucide-react';

// Mengimpor foto kegiatan pembelajaran.
import aboutImage from '../../assets/hero.jpg';

// Mengimpor CSS khusus bagian profil singkat.
import './HomeAbout.css';

// Komponen profil singkat pondok.
function HomeAbout() {
  return (
    <section className="home-about">

      {/* Membatasi lebar konten agar tetap rapi. */}
      <div className="about-container">

        {/* Kolom kiri untuk menampilkan foto. */}
        <div className="about-image">
          <img
            src={aboutImage}
            alt="Ilustrasi kegiatan pembelajaran Al-Qur'an"
          />

          {/* Label informasi pada foto. */}
          <div className="about-image-label">
            <span>Belajar dan Bertumbuh</span>
            <strong>Bersama Al-Qur'an</strong>
          </div>
        </div>

        {/* Kolom kanan untuk informasi pondok. */}
        <div className="about-content">

          {/* Label kecil di atas judul. */}
          <span className="section-label">
            Tentang Pondok Kami
          </span>

          {/* Judul pengenalan pondok. */}
          <h2>
            Menumbuhkan Generasi Qur'ani
            <span> yang Berakhlak Mulia</span>
          </h2>

          {/* Deskripsi singkat pondok. */}
          <p>
            Pondok Tahfidz Ar-Rahman merupakan lingkungan
            pembelajaran Al-Qur'an yang mendukung proses
            belajar, menghafal, serta pembentukan adab
            dalam kehidupan sehari-hari.
          </p>

          <p>
            Melalui proses pembelajaran yang terarah,
            santri diharapkan dapat tumbuh menjadi generasi
            yang dekat dengan Al-Qur'an.
          </p>

          {/* Tombol menuju halaman profil lengkap. */}
          <Link to="/profil" className="about-button">
            Kenali Pondok Kami
            <ArrowRight size={17} />
          </Link>

        </div>
      </div>
    </section>
  );
}

// Mengekspor komponen agar dapat digunakan di HomePage.jsx.
export default HomeAbout;
