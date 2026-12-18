/*
 * Komponen untuk menampilkan keunggulan
 * Pondok Tahfidz Ar-Rahman di halaman beranda.
 */

// Mengimpor ikon dari Lucide React.
import {
  BookOpen,
  Heart,
  GraduationCap,
  Star
} from 'lucide-react';

// Mengimpor CSS untuk mengatur tampilan kartu keunggulan.
import './HomeHighlights.css';

// Daftar keunggulan yang akan ditampilkan.
const highlights = [
  {
    icon: BookOpen,
    title: 'Pembelajaran Al-Qur’an',
    description:
      'Mendukung proses belajar membaca dan menghafal Al-Qur’an.'
  },
  {
    icon: Heart,
    title: 'Lingkungan Islami',
    description:
      'Menghadirkan suasana belajar yang dekat dengan nilai-nilai Islam.'
  },
  {
    icon: GraduationCap,
    title: 'Pendampingan Belajar',
    description:
      'Proses pembelajaran dengan bimbingan dan arahan pengajar.'
  },
  {
    icon: Star,
    title: 'Pembentukan Adab',
    description:
      'Menanamkan kebiasaan baik dalam kehidupan sehari-hari.'
  }
];

// Komponen bagian keunggulan halaman beranda.
function HomeHighlights() {
  return (
    <section className="home-highlights">

      {/* Pembungkus konten agar lebarnya konsisten. */}
      <div className="highlights-container">

        {/* Judul dan pengantar bagian. */}
        <div className="highlights-heading">
          <span className="section-label">
            Mengapa Memilih Kami?
          </span>

          <h2>
            Belajar Al-Qur’an dengan
            <span> Nilai dan Keteladanan</span>
          </h2>

          <p>
            Mendukung proses tumbuh dan belajar melalui
            pembelajaran Al-Qur’an serta pembentukan adab.
          </p>
        </div>

        {/* Menampilkan seluruh keunggulan dalam bentuk kartu. */}
        <div className="highlights-grid">
          {highlights.map((item, index) => {

            // Mengambil komponen ikon sesuai data keunggulan.
            const Icon = item.icon;

            return (
              <article
                className="highlight-card"
                key={item.title}
              >
                {/* Nomor urut kartu. */}
                <span className="highlight-number">
                  0{index + 1}
                </span>

                {/* Ikon keunggulan. */}
                <div className="highlight-icon">
                  <Icon size={25} strokeWidth={1.8} />
                </div>

                {/* Judul dan deskripsi keunggulan. */}
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
}

// Mengekspor komponen agar dapat digunakan di HomePage.jsx.
export default HomeHighlights;
