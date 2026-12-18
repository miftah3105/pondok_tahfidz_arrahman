import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Users,
  HeartHandshake,
  Star,
  UserPlus,
  LogIn,
  ClipboardList,
  CreditCard,
  Clock3,
} from "lucide-react";

import "./HomePage.css";
import { activityData } from "./activityData";

// =====================================
// DATA PROGRAM
// =====================================

const programData = [
  {
    id: "tahsin-dasar",
    number: "01",
    title: "Tahsin Dasar",
    subtitle: "Fondasi bacaan yang benar",
    description:
      "Makharijul huruf, tajwid dasar, dan kelancaran membaca Al-Qur'an.",
    age: "7–12 tahun",
    schedule: "Senin & Rabu",
    icon: <BookOpen size={22} />,
    theme: "program-mint",
  },
  {
    id: "tahfidz-reguler",
    number: "02",
    title: "Tahfidz Reguler",
    subtitle: "Tumbuh bersama hafalan",
    description: "Target hafalan terarah dengan setoran dan muraja'ah rutin.",
    age: "10–17 tahun",
    schedule: "Selasa, Kamis & Sabtu",
    icon: <GraduationCap size={22} />,
    theme: "program-gold",
  },
  {
    id: "murajaah-intensif",
    number: "03",
    title: "Muraja'ah Intensif",
    subtitle: "Menjaga hafalan tetap kuat",
    description: "Pendampingan penguatan hafalan dan evaluasi pekanan.",
    age: "Semua jenjang",
    schedule: "Jumat & Ahad",
    icon: <ShieldCheck size={22} />,
    theme: "program-green",
  },
];

// =====================================
// LANGKAH PENDAFTARAN
// =====================================

const registrationSteps = [
  {
    number: "01",
    title: "Registrasi akun",
    description: "Buat akun wali santri menggunakan data diri dan email aktif.",
    icon: <UserPlus size={20} />,
  },
  {
    number: "02",
    title: "Login akun",
    description:
      "Masuk ke Dashboard Santri menggunakan akun yang telah dibuat.",
    icon: <LogIn size={20} />,
  },
  {
    number: "03",
    title: "Daftarkan ananda",
    description: "Lengkapi formulir pendaftaran dengan data calon santri.",
    icon: <ClipboardList size={20} />,
  },
  {
    number: "04",
    title: "Pembayaran",
    description:
      "Selesaikan pembayaran biaya pendaftaran untuk menyelesaikan proses.",
    icon: <CreditCard size={20} />,
  },
];

// =====================================
// ANIMASI ANGKA STATISTIK
// Bergerak saat bagian statistik terlihat
// =====================================

function AnimatedNumber({ value, suffix = "" }) {
  const numberRef = useRef(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const element = numberRef.current;

    if (!element) return;

    let animationFrame;
    let started = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;

          const duration = 1800;
          const startTime = performance.now();

          const animate = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / duration, 1);

            // Animasi melambat secara halus
            const eased = 1 - Math.pow(1 - progress, 4);

            setCount(Math.floor(value * eased));

            if (progress < 1) {
              animationFrame = requestAnimationFrame(animate);
            } else {
              setCount(value);
            }
          };

          animationFrame = requestAnimationFrame(animate);
          observer.unobserve(element);
        }
      },
      {
        threshold: 0.4,
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();

      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [value]);

  return (
    <strong ref={numberRef}>
      {count}
      {suffix}
    </strong>
  );
}

// =====================================
// HOME PAGE
// =====================================

function HomePage() {
  return (
    <div className="home-page">
      {/* =====================================
          HERO SECTION
      ====================================== */}

      <section className="home-hero public-hero">
        <div className="home-container hero-container">
          {/* HERO CONTENT */}

          <div className="hero-content">
            <span className="hero-badge">
              <span className="badge-pulse"></span>
              Pendaftaran Terbuka
            </span>

            <div className="hero-title-label">
              <span></span>
              PONDOK TAHFIDZ AR-RAHMAN
            </div>

            <h1>
              Bertumbuh dalam iman,
              <span> dekat dengan</span>
              <em> Al-Qur’an.</em>
            </h1>

            <p className="hero-description">
              Lingkungan belajar yang hangat untuk membentuk bacaan yang baik,
              hafalan yang terjaga, dan adab yang melekat.
            </p>

            <div className="hero-buttons">
              <Link to="/login" className="button-gold">
                Daftarkan ananda
                <ArrowRight size={17} />
              </Link>

              <Link to="/program" className="button-outline">
                Lihat program
              </Link>
            </div>

            {/* TRUST INFORMATION */}

            <div className="hero-trust">
              <div className="trust-icons">
                <span>
                  <Users size={15} />
                </span>

                <span>
                  <BookOpen size={15} />
                </span>

                <span>
                  <HeartHandshake size={15} />
                </span>
              </div>

              <div>
                <strong>Lingkungan belajar Qur'ani</strong>
                <small>Bertumbuh bersama dalam kebaikan</small>
              </div>
            </div>
          </div>

          {/* HERO IMAGE */}

          <div className="hero-visual">
            <div className="hero-image-wrapper">
              <img
                src="/images/01-foto-utama.jpg"
                alt="Santri sedang membaca Al-Qur'an"
              />
            </div>

            {/* FLOATING CARD ATAS */}

            <div className="hero-floating-card hero-card-top">
              <div className="floating-icon">
                <BookOpen size={20} />
              </div>

              <div>
                <strong>Belajar Al-Qur'an</strong>
                <span>Dimulai dari langkah kecil</span>
              </div>
            </div>

            {/* FLOATING CARD BAWAH */}

            <div className="hero-floating-card hero-card-bottom">
              <div className="floating-icon">
                <ShieldCheck size={20} />
              </div>

              <div>
                <strong>Adab • Ilmu • Amal</strong>
                <span>Prinsip pembelajaran</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
    STATISTIK PONDOK
====================================== */}

      <section className="home-statistics">
        <div className="home-container statistics-grid">
          <div className="statistic-item">
            <AnimatedNumber value={120} suffix="+" />
            <span>Santri bertumbuh</span>
          </div>

          <div className="statistic-item">
            <AnimatedNumber value={8} />
            <span>Pengajar pendamping</span>
          </div>

          <div className="statistic-item">
            <AnimatedNumber value={3} />
            <span>Program utama</span>
          </div>

          <div className="statistic-item">
            <AnimatedNumber value={6} />
            <span>Tahun mengabdi</span>
          </div>
        </div>
      </section>

      {/* =====================================
          TENTANG PONDOK
      ====================================== */}

      <section className="home-about section-spacing">
        <div className="home-container about-grid">
          <div className="about-visual">
            <div className="about-image">
              <img
                src="/images/02-membaca-al-quran.jpg"
                alt="Santri sedang membaca Al-Qur'an"
              />
            </div>

            <div className="about-decoration"></div>

            <div className="about-caption">
              <Star size={15} />

              <span>
                Belajar dengan hati,
                <br />
                tumbuh dengan adab.
              </span>
            </div>
          </div>

          <div className="about-content">
            <span className="section-eyebrow">Rumah Tahfidz Ar-Rahman</span>

            <h2>Lebih dari sekadar menghafal</h2>

            <p className="about-description">
              Kami percaya bahwa perjalanan bersama Al-Qur'an dimulai dari rasa
              nyaman, pendampingan yang sabar, dan kebiasaan baik yang dilakukan
              setiap hari.
            </p>

            <div className="about-feature">
              <div className="feature-icon">
                <HeartHandshake size={19} />
              </div>

              <div>
                <strong>Pendampingan personal</strong>
                <p>
                  Kelompok belajar kecil agar setiap santri mendapat perhatian.
                </p>
              </div>
            </div>

            <div className="about-feature">
              <div className="feature-icon">
                <BookOpen size={19} />
              </div>

              <div>
                <strong>Metode bertahap</strong>
                <p>
                  Target disesuaikan dengan kemampuan dan ilmu belajar santri.
                </p>
              </div>
            </div>

            <div className="about-feature">
              <div className="feature-icon">
                <Users size={19} />
              </div>

              <div>
                <strong>Lingkungan suportif</strong>
                <p>Kolaborasi pondok, santri, dan wali dalam setiap proses.</p>
              </div>
            </div>

            <Link to="/profil" className="text-link">
              Kenali kami lebih dekat
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================
          PROGRAM PONDOK
      ====================================== */}

      {/* =====================================
    PROGRAM PONDOK
====================================== */}

      <section className="home-programs section-spacing">
        <div className="home-container">
          <div className="section-heading">
            <span className="section-eyebrow">Program pembelajaran</span>

            <h2>Setiap langkah punya ritmenya</h2>

            <p>
              Pilih program yang paling sesuai dengan kebutuhan dan tahap
              belajar ananda.
            </p>
          </div>

          <div className="program-grid">
            {programData.map((program) => (
              <article
                className={`program-card ${program.theme}`}
                key={program.id}
              >
                <div className="program-card-top">
                  <div className="program-icon">{program.icon}</div>
                  <span className="program-number">{program.number}</span>
                </div>

                <div className="program-card-content">
                  <h3>{program.title}</h3>
                  <span className="program-subtitle">{program.subtitle}</span>

                  <p className="program-description">{program.description}</p>

                  <div className="program-meta">
                    <span>
                      <Users size={15} />
                      {program.age}
                    </span>

                    <span>
                      <Clock3 size={15} />
                      {program.schedule}
                    </span>
                  </div>

                  <Link
                    to={`/program?detail=${encodeURIComponent(program.id)}`}
                    className="program-link"
                    aria-label={`Pelajari program ${program.title}`}
                  >
                    Pelajari program
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================
          KEGIATAN PONDOK
      ====================================== */}

      <section className="home-activities section-spacing">
        <div className="home-container activities-container">
          <div className="activities-intro">
            <span className="section-eyebrow">Ruang bertumbuh</span>

            <h2>Hari-hari yang bermakna</h2>

            <p>
              Belajar, mengulang hafalan, dan membangun kebersamaan dalam
              suasana yang saling menguatkan.
            </p>

            <Link to="/kegiatan" className="text-link">
              Lihat seluruh kegiatan
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="activities-gallery">
            {activityData.slice(0, 2).map((activity) => (
              <Link
                to="/kegiatan"
                className="activity-image-card"
                key={activity.title}
              >
                <img src={activity.image} alt={activity.alt} loading="lazy" />

                <div className="activity-overlay">
                  <span>{activity.category}</span>

                  <h3>{activity.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================
          CTA PENDAFTARAN
      ====================================== */}

      <section className="home-cta-section">
        <div className="home-container">
          <div className="home-cta">
            <div className="cta-pattern"></div>

            <div className="cta-content">
              <span className="hero-badge">
                <span className="badge-pulse"></span>
                Pendaftaran Terbuka
              </span>

              <h2>Siap menemani langkah pertama ananda?</h2>

              <p>
                Konsultasikan pilihan program atau langsung mulai proses
                pendaftaran secara online.
              </p>
            </div>

            <div className="cta-actions">
              <Link to="/login" className="button-gold">
                Daftar sekarang
                <ArrowRight size={16} />
              </Link>

              <Link to="/kontak" className="button-outline">
                Hubungi kami
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
