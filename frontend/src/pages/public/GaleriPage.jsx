import { useEffect, useRef, useState } from "react";
import { Eye, X } from "lucide-react";
import { getKontenPublik } from "../../services/kontenService";
import "./GaleriPage.css";
import { activityData } from "./activityData";

const pondokDocumentation = [
  {
    image: "/images/galeri/finalisasi-01.jpeg",
    alt: "Pengurus dan pimpinan Rumah Tahfidz Ar-Rahman melihat hasil website.",
  },
  {
    image: "/images/galeri/finalisasi-02.jpeg",
    alt: "Suasana pertemuan bersama pimpinan Rumah Tahfidz Ar-Rahman.",
  },
  {
    image: "/images/galeri/finalisasi-03.jpeg",
    alt: "Dokumentasi finalisasi website bersama pengurus pondok.",
  },
  {
    image: "/images/galeri/finalisasi-04.jpeg",
    alt: "Foto bersama setelah peninjauan website pondok.",
  },
  {
    image: "/images/galeri/wawancara-01.jpeg",
    alt: "Wawancara bersama pengajar Rumah Tahfidz Ar-Rahman.",
  },
  {
    image: "/images/galeri/wawancara-02.jpeg",
    alt: "Perbincangan dan pendampingan belajar di pondok tahfidz.",
  },
  {
    image: "/images/galeri/wawancara-03.jpeg",
    alt: "Dokumentasi wawancara dengan mitra Rumah Tahfidz Ar-Rahman.",
  },
  {
    image: "/images/galeri/wawancara-04.jpeg",
    alt: "Pengajar berbincang dengan santri saat kegiatan berlangsung.",
  },
  {
    image: "/images/galeri/wawancara-05.jpeg",
    alt: "Kebersamaan pengajar dan mitra pondok tahfidz.",
  },
  {
    image: "/images/galeri/diskusi-01.jpeg",
    alt: "Diskusi pengembangan website bersama pengurus pondok.",
  },
  {
    image: "/images/galeri/diskusi-02.jpeg",
    alt: "Pengurus pondok meninjau website pada laptop.",
  },
  {
    image: "/images/galeri/diskusi-03.jpeg",
    alt: "Suasana diskusi dan finalisasi website pondok.",
  },
  {
    image: "/images/galeri/diskusi-04.jpeg",
    alt: "Pembahasan website bersama tim dan pengurus Rumah Tahfidz Ar-Rahman.",
  },
  {
    image: "/images/galeri/diskusi-05.jpeg",
    alt: "Dokumentasi diskusi bersama mitra Rumah Tahfidz Ar-Rahman.",
  },
];

const kelompokFoto = [
  pondokDocumentation.filter((photo) => photo.image.includes("finalisasi")),
  activityData,
  pondokDocumentation.filter((photo) => photo.image.includes("diskusi")),
  pondokDocumentation.filter((photo) => photo.image.includes("wawancara")),
];

const fotoDalamPola = [];
const jumlahFotoTerbanyak = Math.max(...kelompokFoto.map((group) => group.length));

for (let index = 0; index < jumlahFotoTerbanyak; index += 1) {
  kelompokFoto.forEach((group) => {
    if (group[index]) fotoDalamPola.push(group[index]);
  });
}

function GalleryPhoto({ photo, onOpen }) {
  return (
    <button
      type="button"
      className="galeri-card"
      onClick={() => onOpen(photo)}
      aria-label={`Lihat foto: ${photo.alt}`}
    >
      <img
        src={photo.image}
        alt=""
        className="galeri-image"
        loading="lazy"
        decoding="async"
      />
      <span className="galeri-card-overlay" aria-hidden="true">
        <Eye size={19} />
        <span>Lihat foto</span>
      </span>
    </button>
  );
}

function GaleriPage() {
  const [dataGaleri, setDataGaleri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fotoTerpilih, setFotoTerpilih] = useState(null);
  const tombolTutupRef = useRef(null);
  const fotoPemicuRef = useRef(null);

  function bukaFoto(photo) {
    fotoPemicuRef.current = document.activeElement;
    setFotoTerpilih(photo);
  }

  useEffect(() => {
    if (!fotoTerpilih) return undefined;

    const overflowSebelumnya = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    tombolTutupRef.current?.focus();

    function tutupDenganEscape(event) {
      if (event.key === "Escape") {
        setFotoTerpilih(null);
      } else if (event.key === "Tab") {
        event.preventDefault();
        tombolTutupRef.current?.focus();
      }
    }

    window.addEventListener("keydown", tutupDenganEscape);

    return () => {
      document.body.style.overflow = overflowSebelumnya;
      window.removeEventListener("keydown", tutupDenganEscape);
      fotoPemicuRef.current?.focus();
    };
  }, [fotoTerpilih]);

  useEffect(() => {
    async function ambilDataGaleri() {
      try {
        const data = await getKontenPublik("Galeri");
        setDataGaleri(data);
      } catch (err) {
        console.error("Gagal mengambil galeri:", err);
        setError("Foto tambahan belum dapat dimuat.");
      } finally {
        setLoading(false);
      }
    }

    ambilDataGaleri();
  }, []);

  return (
    <div className="galeri-page">
      <section className="galeri-hero public-hero">
        <div className="galeri-container">
          <h1>Dokumentasi Pondok</h1>
        </div>
      </section>

      <section className="galeri-section" aria-label="Foto Rumah Tahfidz Ar-Rahman">
        <div className="galeri-container">
          {loading && (
            <p className="galeri-message">Memuat dokumentasi...</p>
          )}
          {error && <p className="galeri-message">{error}</p>}

          <div className="galeri-grid">
            {fotoDalamPola.map((item) => (
              <GalleryPhoto
                key={item.image}
                photo={item}
                onOpen={bukaFoto}
              />
            ))}

            {dataGaleri
              .filter((item) => {
                const informasiFoto = `${item.judul ?? ""} ${item.isi_konten ?? ""}`;
                const fotoPapan = /\b(visi|misi|spanduk|banner)\b/i.test(informasiFoto);

                return item.alamat_gambar && !fotoPapan;
              })
              .map((item) => (
                <GalleryPhoto
                  key={item.id}
                  photo={{
                    image: item.alamat_gambar,
                    alt: item.judul || "Dokumentasi pondok",
                  }}
                  onOpen={bukaFoto}
                />
              ))}
          </div>
        </div>
      </section>

      {fotoTerpilih && (
        <div
          className="galeri-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Tampilan foto dokumentasi"
          onClick={(event) => {
            if (event.target === event.currentTarget) setFotoTerpilih(null);
          }}
        >
          <button
            type="button"
            className="galeri-lightbox-close"
            ref={tombolTutupRef}
            onClick={() => setFotoTerpilih(null)}
            aria-label="Tutup foto"
          >
            <X size={24} />
          </button>
          <img
            className="galeri-lightbox-image"
            src={fotoTerpilih.image}
            alt={fotoTerpilih.alt}
          />
        </div>
      )}
    </div>
  );
}

export default GaleriPage;
