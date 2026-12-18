import RegistrationForm from './RegistrationForm';
import './PendaftaranPage.css';

// Halaman utama pendaftaran santri.
function PendaftaranPage() {
  return (
    <main className="registration-page">

      {/* Judul dan pengantar halaman pendaftaran. */}
      <section className="registration-heading public-hero">
        <span>PENDAFTARAN SANTRI</span>

        <h1>
          Bergabung Bersama Pondok Tahfidz
          <em> Ar-Rahman</em>
        </h1>

        <p>
          Silakan lengkapi data calon santri dan wali
          untuk memulai proses pendaftaran.
        </p>
      </section>

      {/* Menampilkan formulir pendaftaran. */}
      <section className="registration-content">
        <RegistrationForm />
      </section>

    </main>
  );
}

export default PendaftaranPage;
