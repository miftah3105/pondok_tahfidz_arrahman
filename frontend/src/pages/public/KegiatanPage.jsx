import { useEffect, useState } from "react";
import { BookOpen, GraduationCap, HandHeart, ShieldCheck } from "lucide-react";
import { getKontenPublik } from "../../services/kontenService";
import "./KegiatanPage.css";
import { activityData } from "./activityData";

const learningActivities = [
  {
    number: "01",
    title: "Tahsin",
    description: "Memperbaiki bacaan Al-Qur'an sesuai kaidah tajwid.",
    icon: BookOpen,
    theme: "activity-sage",
  },
  {
    number: "02",
    title: "Tahfidz",
    description: "Menghafal Al-Qur'an dengan metode talaqqi, muraja'ah, dan evaluasi.",
    icon: GraduationCap,
    theme: "activity-gold",
  },
  {
    number: "03",
    title: "Praktik Ibadah",
    description: "Bimbingan ibadah sehari-hari sesuai sunnah Rasulullah.",
    icon: HandHeart,
    theme: "activity-cream",
  },
  {
    number: "04",
    title: "Hafalan Doa dan Hadis",
    description: "Menghafal doa harian dan hadis pilihan beserta maknanya.",
    icon: ShieldCheck,
    theme: "activity-honey",
  },
];

function KegiatanPage() {
  const [dataKegiatan, setDataKegiatan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function ambilDataKegiatan() {
      try {
        const data = await getKontenPublik("Kegiatan");
        setDataKegiatan(data);
      } catch (err) {
        console.error("Gagal mengambil kegiatan:", err);
        setError("Dokumentasi tambahan belum dapat dimuat.");
      } finally {
        setLoading(false);
      }
    }

    ambilDataKegiatan();
  }, []);

  return (
    <div className="kegiatan-page">
      <section className="kegiatan-hero public-hero">
        <div className="kegiatan-container">
          <span>AKTIVITAS KAMI</span>

          <h1>Kegiatan Pondok Tahfidz Ar-Rahman</h1>

          <p>
            Berbagai aktivitas pembelajaran dan kegiatan
            untuk membentuk generasi Qur'ani yang berilmu
            dan berakhlak mulia.
          </p>
        </div>
      </section>

      <section className="learning-activity-section">
        <div className="kegiatan-container">
          <div className="learning-activity-heading">
            <span>KEGIATAN PEMBELAJARAN</span>
            <h2>Belajar, Menghafal, dan Mengamalkan</h2>
            <p>
              Berbagai kegiatan pembelajaran untuk mendekatkan santri dengan
              Al-Qur'an dan nilai-nilai Islam.
            </p>
          </div>

          <div className="learning-activity-grid">
            {learningActivities.map((activity) => {
              const Icon = activity.icon;

              return (
                <article
                  className={`learning-activity-card ${activity.theme}`}
                  key={activity.title}
                >
                  <span className="learning-activity-number" aria-hidden="true">
                    {activity.number}
                  </span>
                  <span className="learning-activity-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <h3>{activity.title}</h3>
                  <p>{activity.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="kegiatan-section">
        <div className="kegiatan-container">
          <div className="kegiatan-heading">
            <h2>Dokumentasi Kegiatan</h2>

            <p>
              Lihat berbagai kegiatan dan aktivitas
              santri Pondok Tahfidz Ar-Rahman.
            </p>
          </div>

          {loading && (
            <p className="kegiatan-message">Memuat dokumentasi tambahan...</p>
          )}
          {error && <p className="kegiatan-message">{error}</p>}

          <div className="kegiatan-grid">
            {activityData.map((activity) => (
              <article className="kegiatan-card" key={activity.image}>
                <img
                  src={activity.image}
                  alt={activity.alt}
                  className="kegiatan-image"
                  loading="lazy"
                />

                <div className="kegiatan-card-content">
                  <span className="kegiatan-card-category">
                    {activity.category}
                  </span>
                  <h3>{activity.title}</h3>
                  <p>{activity.description}</p>
                </div>
              </article>
            ))}

            {dataKegiatan.map((item) => (
              <article className="kegiatan-card" key={item.id}>
                {item.alamat_gambar && (
                  <img
                    src={item.alamat_gambar}
                    alt={item.judul}
                    className="kegiatan-image"
                    loading="lazy"
                  />
                )}

                <div className="kegiatan-card-content">
                  <h3>{item.judul}</h3>
                  <p>{item.isi_konten}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default KegiatanPage;
