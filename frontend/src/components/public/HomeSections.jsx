import React from "react";
import { Link } from "react-router-dom";
import {
  HeartHandshake,
  BookOpen,
  Users,
  GraduationCap,
  ShieldCheck,
  Clock3,
  FileText,
  UserCheck,
  ArrowRight,
} from "lucide-react";

import "./HomeSections.css";

const programs = [
  {
    number: "01",
    title: "Tahsin Dasar",
    subtitle: "Fondasi bacaan yang benar",
    description:
      "Makharijul huruf, tajwid dasar, dan kelancaran membaca.",
    age: "7–12 tahun",
    schedule: "Senin & Rabu",
    icon: BookOpen,
    theme: "mint",
  },
  {
    number: "02",
    title: "Tahfidz Reguler",
    subtitle: "Tumbuh bersama hafalan",
    description:
      "Target hafalan terarah dengan setoran dan muraja’ah rutin.",
    age: "10–17 tahun",
    schedule: "Selasa, Kamis & Sabtu",
    icon: GraduationCap,
    theme: "cream",
  },
  {
    number: "03",
    title: "Muraja’ah Intensif",
    subtitle: "Menjaga hafalan tetap kuat",
    description:
      "Pendampingan penguatan hafalan dan evaluasi pekanan.",
    age: "Semua jenjang",
    schedule: "Jumat & Ahad",
    icon: ShieldCheck,
    theme: "green",
  },
];

const advantages = [
  {
    icon: HeartHandshake,
    title: "Pendampingan personal",
    description: "Kelompok belajar kecil agar setiap santri mendapat perhatian.",
  },
  {
    icon: BookOpen,
    title: "Metode bertahap",
    description: "Target disesuaikan dengan kemampuan dan ritme belajar.",
  },
  {
    icon: Users,
    title: "Lingkungan suportif",
    description: "Kolaborasi pondok, santri, dan wali dalam setiap proses.",
  },
];

const steps = [
  {
    icon: FileText,
    title: "Isi formulir",
    description: "Lengkapi data calon santri dan wali secara online.",
  },
  {
    icon: UserCheck,
    title: "Verifikasi admin",
    description: "Tim kami memeriksa data dan menghubungi wali.",
  },
  {
    icon: GraduationCap,
    title: "Mulai belajar",
    description: "Santri diterima dan mengikuti orientasi program.",
  },
];

export default function HomeSections() {
  return (
    <>
      {/* TENTANG KAMI */}
      <section className="about-section">
        <div className="about-container">
          <div className="about-visual">
            <div className="about-image-backdrop"></div>

            <img
              src="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=85&w=1000&auto=format&fit=crop"
              alt="Al-Qur'an terbuka untuk dipelajari"
              className="about-image"
            />

            <div className="about-image-note">
              <span>★</span>
              <p>
                Belajar dengan hati,
                <br />
                tumbuh dengan adab.
              </p>
            </div>
          </div>

          <div className="about-content">
            <span className="section-eyebrow">RUMAH TAHFIDZ AR-RAHMAN</span>

            <h2>
              Lebih dari sekadar
              <br />
              menghafal
            </h2>

            <p className="about-description">
              Kami percaya bahwa perjalanan bersama Al-Qur’an dimulai
              dari rasa nyaman, pendampingan yang sabar, dan kebiasaan
              baik yang dilakukan setiap hari.
            </p>

            <div className="advantages-list">
              {advantages.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div className="advantage-item" key={index}>
                    <div className="advantage-icon">
                      <Icon size={21} />
                    </div>

                    <div>
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link to="/profil" className="text-link">
              Kenali kami lebih dekat <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* PROGRAM PEMBELAJARAN */}
      <section className="program-section">
        <div className="program-container">
          <div className="section-heading">
            <span className="section-eyebrow">PROGRAM PEMBELAJARAN</span>

            <h2>
              Setiap langkah punya
              <br />
              ritmenya
            </h2>

            <p>
              Pilih program yang paling sesuai dengan kebutuhan
              dan tahap belajar ananda.
            </p>
          </div>

          <div className="program-grid">
            {programs.map((program) => {
              const Icon = program.icon;

              return (
                <article
                  className={`program-card ${program.theme}`}
                  key={program.number}
                >
                  <span className="program-number">{program.number}</span>

                  <div className="program-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{program.title}</h3>
                  <span className="program-subtitle">
                    {program.subtitle}
                  </span>

                  <p className="program-description">
                    {program.description}
                  </p>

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

                  <Link to="/program" className="program-link">
                    Pelajari program
                    <ArrowRight size={17} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ALUR PENDAFTARAN */}
      <section className="registration-steps-section">
        <div className="steps-container">
          <div className="section-heading">
            <span className="section-eyebrow">PENDAFTARAN MUDAH</span>

            <h2>
              Tiga langkah memulai
              <br />
              perjalanan
            </h2>
          </div>

          <div className="steps-grid">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div className="step-item" key={index}>
                  <div className="step-icon-wrapper">
                    <Icon size={24} />
                    <span>{index + 1}</span>
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              );
            })}
          </div>

          <Link to="/pendaftaran" className="primary-button">
            Mulai pendaftaran <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* GALERI DAN CTA */}
      <section className="gallery-cta-section">
        <div className="gallery-container">
          <div className="gallery-intro">
            <span className="section-eyebrow">RUANG BERTUMBUH</span>

            <h2>
              Hari-hari yang
              <br />
              bermakna
            </h2>

            <p>
              Belajar, mengulang hafalan, dan membangun kebersamaan
              dalam suasana yang saling menguatkan.
            </p>

            <Link to="/galeri" className="text-link">
              Lihat seluruh galeri <ArrowRight size={17} />
            </Link>
          </div>

          <div className="gallery-images">
            <img
              src="https://images.unsplash.com/photo-1564769625905-50e93615e769?q=85&w=800&auto=format&fit=crop"
              alt="Suasana masjid"
            />

            <img
              src="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=85&w=800&auto=format&fit=crop"
              alt="Al-Qur'an untuk kegiatan belajar"
            />
          </div>
        </div>

        <div className="cta-banner">
          <div className="cta-content">
            <span className="cta-badge">Pendaftaran dibuka</span>

            <h2>Siap menemani langkah pertama ananda?</h2>

            <p>
              Konsultasikan pilihan program atau langsung isi formulir
              pendaftaran.
            </p>
          </div>

          <div className="cta-actions">
            <Link to="/pendaftaran" className="cta-button-gold">
              Daftar sekarang <ArrowRight size={17} />
            </Link>

            <Link to="/kontak" className="cta-button-outline">
              Hubungi kami
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}