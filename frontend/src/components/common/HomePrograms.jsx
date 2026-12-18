/*
 * Komponen untuk menampilkan ringkasan program
 * pembelajaran di halaman Beranda.
 */

// Mengimpor Link untuk menuju halaman program.
import { Link } from 'react-router-dom';

// Mengimpor ikon dari Lucide React.
import {
  BookOpen,
  GraduationCap,
  Heart
} from 'lucide-react';

// Mengimpor CSS khusus bagian program.
import './HomePrograms.css';

// Data program sementara yang ditampilkan pada halaman Beranda.
const programs = [
  {
    id: 1,
    icon: BookOpen,
    title: 'Program Tahsin',
    description:
      'Membimbing santri untuk memperbaiki bacaan Al-Qur’an sesuai kaidah tajwid.'
  },
  {
    id: 2,
    icon: GraduationCap,
    title: 'Program Tahfidz',
    description:
      'Mendampingi santri dalam proses menghafal dan menjaga hafalan Al-Qur’an.'
  },
  {
    id: 3,
    icon: Heart,
    title: 'Pembinaan Adab',
    description:
      'Menanamkan nilai kesopanan, kedisiplinan, dan akhlak mulia dalam keseharian.'
  }
];

// Komponen bagian program pembelajaran.
function HomePrograms() {
  return (
    <section className="home-programs">

      {/* Membatasi lebar konten program. */}
      <div className="programs-container">

        {/* Judul dan pengantar bagian program. */}
        <div className="programs-heading">
          <span className="section-label">
            Program Pembelajaran
          </span>

          <h2>
            Belajar Al-Qur’an dengan
            <span> Pendampingan Terarah</span>
          </h2>

          <p>
            Mengenal kegiatan pembelajaran yang mendukung
            perkembangan bacaan, hafalan, dan adab santri.
          </p>
        </div>

        {/* Menampilkan seluruh kartu program. */}
        <div className="programs-grid">
          {programs.map((program) => {

            // Mengambil ikon sesuai data masing-masing program.
            const ProgramIcon = program.icon;

            return (
              <article className="program-card" key={program.id}>

                {/* Ikon program. */}
                <div className="program-icon">
                  <ProgramIcon size={28} />
                </div>

                {/* Informasi program. */}
                <h3>{program.title}</h3>

                <p>{program.description}</p>

                {/* Tautan menuju halaman program. */}
                <Link
                  to="/program"
                  className="program-link"
                >
                  Pelajari lebih lanjut
                  <span aria-hidden="true">→</span>
                </Link>

              </article>
            );
          })}
        </div>

        {/* Tombol untuk melihat semua program. */}
        <div className="programs-action">
          <Link to="/program" className="programs-button">
            Lihat Semua Program
          </Link>
        </div>

      </div>
    </section>
  );
}

// Mengekspor komponen agar dapat digunakan di HomePage.jsx.
export default HomePrograms;
