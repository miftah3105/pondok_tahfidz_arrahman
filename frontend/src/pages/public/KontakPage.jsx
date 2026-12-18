import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Camera, MapPin, Phone } from "lucide-react";
import { getKontenPublik } from "../../services/kontenService";
import "./KontakPage.css";

const kontakLangsung = [
  {
    judul: "Kunjungi pondok",
    informasi: "Jl. Danau Singkarak No. 3, Ampang, Padang",
    tindakan: "Lihat petunjuk lokasi",
    href: "https://www.google.com/maps/search/?api=1&query=Jl.+Danau+Singkarak+No.+3+Ampang+Padang",
    icon: MapPin,
  },
  {
    judul: "WhatsApp",
    informasi: "0822 8525 2082",
    tindakan: "Hubungi melalui WhatsApp",
    href: "https://wa.me/6282285252082",
    icon: Phone,
  },
  {
    judul: "WhatsApp",
    informasi: "0823 7172 9778",
    tindakan: "Hubungi melalui WhatsApp",
    href: "https://wa.me/6282371729778",
    icon: Phone,
  },
  {
    judul: "Instagram",
    informasi: "@tahfidzquran_arrahman",
    tindakan: "Kunjungi Instagram",
    href: "https://www.instagram.com/tahfidzquran_arrahman/",
    icon: Camera,
  },
];

function KontakPage() {
  const [dataKontak, setDataKontak] = useState([]);

  useEffect(() => {
    async function ambilDataKontak() {
      try {
        const data = await getKontenPublik("Kontak");
        setDataKontak(data);
      } catch (err) {
        console.error("Gagal mengambil informasi kontak:", err);
      }
    }

    ambilDataKontak();
  }, []);

  return (
    <div className="kontak-page">
      <section className="kontak-hero public-hero">
        <div className="kontak-container">
          <span>HUBUNGI KAMI</span>
          <h1>Kontak Pondok Tahfidz Ar-Rahman</h1>
          <p>
            Kami siap membantu memberikan informasi mengenai program,
            kegiatan, dan pendaftaran santri.
          </p>
        </div>
      </section>

      <section className="kontak-section">
        <div className="kontak-container">
          <div className="kontak-heading">
            <span>TERHUBUNG DENGAN KAMI</span>
            <h2>Informasi Kontak</h2>
            <p>
              Pilih cara yang paling nyaman untuk bertanya tentang program,
              kegiatan, atau pendaftaran santri.
            </p>
          </div>

          <div className="kontak-grid">
            {kontakLangsung.map((item) => {
              const Icon = item.icon;

              return (
                <a
                  className="kontak-card"
                  href={item.href}
                  key={item.informasi}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="kontak-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="kontak-card-copy">
                    <span className="kontak-card-title">{item.judul}</span>
                    <strong>{item.informasi}</strong>
                    <span className="kontak-card-action">
                      {item.tindakan}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </span>
                </a>
              );
            })}
          </div>

          <div className="kontak-location">
            <div className="kontak-location-copy">
              <span>LOKASI PONDOK</span>
              <h2>Silakan berkunjung</h2>
              <p>
                Jl. Danau Singkarak No. 3, Ampang, Padang. Buka peta untuk
                melihat petunjuk perjalanan.
              </p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Jl.+Danau+Singkarak+No.+3+Ampang+Padang"
                target="_blank"
                rel="noopener noreferrer"
                className="kontak-map-link"
              >
                Buka Google Maps
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>

            <div className="kontak-map-frame">
              <iframe
                title="Peta lokasi Pondok Tahfidz Ar-Rahman"
                src="https://www.google.com/maps?q=Pondok%20Tahfidz%20Ar-Rahman%20Ampang%20Padang&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>

          {dataKontak.length > 0 && (
            <div className="kontak-additional">
              <h2>Informasi lainnya</h2>
              <div className="kontak-additional-grid">
                {dataKontak.map((item) => (
                  <article className="kontak-additional-card" key={item.id}>
                    <h3>{item.judul}</h3>
                    <p>{item.isi_konten}</p>
                    {item.alamat_gambar && (
                      <img
                        src={item.alamat_gambar}
                        alt={item.judul}
                        loading="lazy"
                      />
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="kontak-registration">
            <h2>Ingin Bergabung Bersama Kami?</h2>
            <p>
              Buat akun wali atau masuk terlebih dahulu, lalu lanjutkan ke
              formulir pendaftaran santri.
            </p>
            <Link to="/login?mode=register&next=%2Fpendaftaran">
              Daftar / Masuk Akun
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default KontakPage;
