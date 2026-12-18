import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Clock3,
  GraduationCap,
  ShieldCheck,
  Users,
} from "lucide-react";

import "./ProgramPage.css";

const programs = [
  {
    id: "tahsin-dasar",
    title: "Tahsin Dasar",
    description: "Makharijul huruf, tajwid dasar, dan kelancaran membaca.",
    detail:
      "Program Tahsin Dasar membantu santri memperbaiki bacaan Al-Qur'an secara bertahap. Pembelajaran berfokus pada pengenalan makharijul huruf, penerapan tajwid dasar, serta latihan membaca Al-Qur'an dengan baik dan benar.",
    age: "7-12 tahun",
    image: "/images/02-membaca-al-quran.jpg",
    imageAlt: "Al-Qur'an terbuka untuk kegiatan belajar membaca.",
    schedule: "Senin & Rabu",
    time: "15.30-17.00 WIB",
    capacity: "Maks. 12 santri",
    icon: BookOpen,
    activities: [
      "Pengenalan dan pelafalan makharijul huruf.",
      "Pembelajaran tajwid dasar.",
      "Latihan membaca Al-Qur'an secara bertahap.",
      "Evaluasi dan perbaikan bacaan santri.",
    ],
  },
  {
    id: "tahfidz-reguler",
    title: "Tahfidz Reguler",
    description: "Target hafalan terarah dengan setoran dan muraja'ah rutin.",
    detail:
      "Program Tahfidz Reguler membimbing santri dalam menghafal Al-Qur'an secara bertahap. Santri mendapatkan pendampingan melalui setoran hafalan, pengulangan ayat, dan muraja'ah rutin untuk menjaga kualitas hafalan.",
    age: "10-17 tahun",
    image: "/images/01-foto-utama.jpg",
    imageAlt: "Seseorang membaca Al-Qur'an dengan khusyuk.",
    schedule: "Selasa, Kamis & Sabtu",
    time: "15.30-17.00 WIB",
    capacity: "Maks. 12 santri",
    icon: GraduationCap,
    activities: [
      "Menambah hafalan Al-Qur'an secara bertahap.",
      "Setoran hafalan kepada pembimbing.",
      "Muraja'ah untuk menjaga hafalan.",
      "Evaluasi perkembangan hafalan santri.",
    ],
  },
  {
    id: "murajaah-intensif",
    title: "Muraja'ah Intensif",
    description: "Pendampingan penguatan hafalan dan evaluasi pekanan.",
    detail:
      "Program Muraja'ah Intensif berfokus pada penguatan hafalan Al-Qur'an yang telah dipelajari. Santri dibimbing untuk mengulang hafalan secara konsisten agar lebih lancar, terjaga, dan melekat.",
    age: "Semua jenjang",
    image: "/images/05-kegiatan-mengaji.jpg",
    imageAlt: "Al-Qur'an terbuka di atas sajadah saat kegiatan mengaji.",
    schedule: "Jumat & Ahad",
    time: "15.30-17.00 WIB",
    capacity: "Maks. 12 santri",
    icon: ShieldCheck,
    activities: [
      "Pengulangan hafalan yang telah dipelajari.",
      "Penyetoran hafalan secara berkala.",
      "Evaluasi kelancaran dan ketepatan hafalan.",
      "Pembiasaan menjaga hafalan setiap hari.",
    ],
  },
];

function ProgramPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const detailParam = searchParams.get("detail");
  const programTerpilih = programs.find(
    (program) =>
      program.id === detailParam ||
      program.title.toLowerCase() === detailParam?.toLowerCase(),
  );
  const selectedId = programTerpilih?.id ?? null;
  const selectedCardRef = useRef(null);

  useEffect(() => {
    if (!selectedId || !selectedCardRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const frame = requestAnimationFrame(() => {
      selectedCardRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [selectedId]);

  function toggleProgram(id) {
    const nextParams = new URLSearchParams(searchParams);

    if (selectedId === id) {
      nextParams.delete("detail");
    } else {
      nextParams.set("detail", id);
    }

    setSearchParams(nextParams, {
      state: { preserveScroll: true },
    });
  }

  return (
    <div className="program-page">
      <section className="program-hero public-hero">
        <div className="program-container">
          <span className="program-hero-label">Program pembelajaran</span>
          <h1>Belajar Al-Qur'an dengan bimbingan yang terarah</h1>
          <p>
            Pilih program sesuai tahap belajar santri, mulai dari memperbaiki
            bacaan hingga menjaga hafalan.
          </p>
        </div>
      </section>

      <section className="program-section" aria-labelledby="program-section-title">
        <div className="program-container">
          <div className="program-section-heading">
            <div>
              <span>Belajar setahap demi setahap</span>
              <h2 id="program-section-title">Program untuk setiap perjalanan</h2>
            </div>
            <p>
              Kelompok belajar dibatasi agar setiap santri mendapat ruang untuk
              bertanya, berlatih, dan berkembang bersama pembimbing.
            </p>
          </div>

          <div className="program-grid">
            {programs.map((program) => {
              const Icon = program.icon;
              const isSelected = selectedId === program.id;

              return (
                <article
                  className={`program-card ${isSelected ? "program-card-selected" : ""}`}
                  key={program.id}
                  ref={isSelected ? selectedCardRef : null}
                >
                  <button
                    type="button"
                    className="program-card-button"
                    aria-label={`${isSelected ? "Tutup" : "Buka"} detail ${program.title}`}
                    aria-expanded={isSelected}
                    aria-controls={`program-detail-${program.id}`}
                    onClick={() => toggleProgram(program.id)}
                  >
                    <span className="program-card-image-wrap">
                      <img
                        className="program-card-image"
                        src={program.image}
                        alt={program.imageAlt}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="program-age">{program.age}</span>
                    </span>

                    <span className="program-card-content">
                      <span className="program-card-title-row">
                        <span className="program-icon">
                          <Icon size={21} aria-hidden="true" />
                        </span>
                        <span className="program-card-title" role="heading" aria-level="2">
                          {program.title}
                        </span>
                      </span>
                      <span className="program-description">
                        {program.description}
                      </span>

                      <span className="program-meta">
                        <span className="program-meta-item">
                          <CalendarDays size={16} aria-hidden="true" />
                          <span>{program.schedule}</span>
                        </span>
                        <span className="program-meta-item">
                          <Clock3 size={16} aria-hidden="true" />
                          <span>{program.time}</span>
                        </span>
                        <span className="program-meta-item">
                          <Users size={16} aria-hidden="true" />
                          <span>{program.capacity}</span>
                        </span>
                      </span>

                      <span className="program-card-action">
                        <span>{isSelected ? "Tutup rincian" : "Lihat rincian program"}</span>
                        <span className="program-toggle-icon" aria-hidden="true">
                          <ChevronDown size={18} />
                        </span>
                      </span>
                    </span>
                  </button>

                  <div
                    className="program-card-details"
                    id={`program-detail-${program.id}`}
                    hidden={!isSelected}
                  >
                    <div className="program-detail-copy">
                      <span>Tentang program</span>
                      <p>{program.detail}</p>
                    </div>

                    <div className="program-detail-list">
                      <h3>Materi dan kegiatan pembelajaran</h3>
                      <ul>
                        {program.activities.map((activity) => (
                          <li key={activity}>
                            <ShieldCheck size={17} aria-hidden="true" />
                            <span>{activity}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="program-note">
            <span className="program-note-icon">
              <BookOpen size={20} aria-hidden="true" />
            </span>
            <p>
              Belum yakin memilih program? <strong>Hubungi kami</strong> untuk
              berdiskusi tentang kebutuhan belajar santri.
            </p>
            <Link to="/kontak" aria-label="Hubungi pondok tentang program belajar">
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ProgramPage;
