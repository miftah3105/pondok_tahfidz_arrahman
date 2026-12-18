import { useState } from "react";
import { supabase } from "../../config/supabase";
import "./RegistrationForm.css";

// Mengelola formulir pendaftaran dalam tiga tahap.
function RegistrationForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Menyimpan data pendaftaran sementara.
  const [formData, setFormData] = useState({
    studentName: "",
    gender: "",
    birthPlace: "",
    birthDate: "",
    school: "",
    address: "",
    registrantType: "",
    guardianName: "",
    relationship: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    program: "",
  });

  // Memperbarui data formulir.
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => {
      const updatedData = {
        ...previousData,
        [name]: value,
      };

      if (
        name === "studentName" &&
        previousData.registrantType === "Diri sendiri"
      ) {
        updatedData.guardianName = value;
      }

      if (name === "registrantType") {
        if (value === "Diri sendiri") {
          updatedData.guardianName = previousData.studentName;
          updatedData.relationship = "Diri sendiri";
        } else {
          updatedData.guardianName = "";
          updatedData.relationship = "";
        }
      }

      return updatedData;
    });
  }

  // Melanjutkan ke tahap berikutnya.
  function handleNext(event) {
    event.preventDefault();

    const currentForm = event.currentTarget.form;

    if (!currentForm.reportValidity()) {
      return;
    }

    if (currentStep === 2) {
      if (formData.password !== formData.confirmPassword) {
        alert("Password dan konfirmasi password tidak sama.");
        return;
      }

      setCurrentStep(3);
      return;
    }

    setCurrentStep(2);
  }

  // Kembali ke tahap sebelumnya.
  function handleBack() {
    setCurrentStep((previousStep) => previousStep - 1);
  }

  // Mengirim data pendaftaran menggunakan akun yang sudah ada.
  async function handleSubmit() {
    if (isSubmitting) return;

    if (formData.password !== formData.confirmPassword) {
      alert("Password dan konfirmasi password tidak sama.");
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage("");

    try {
      const email = formData.email.trim().toLowerCase();
      const namaWali = formData.guardianName.trim();

      // 1. Login menggunakan akun wali yang sudah terdaftar.
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email,
          password: formData.password,
        });

      if (authError) {
        throw authError;
      }

      if (!authData.user) {
        throw new Error("Login akun gagal.");
      }

      // 2. Memastikan akun memiliki peran wali.
      const { data: akun, error: akunError } = await supabase
        .from("akun")
        .select("id, peran")
        .eq("id", authData.user.id)
        .single();

      if (akunError) {
        throw akunError;
      }

      if (akun.peran !== "wali") {
        throw new Error("Akun ini bukan akun wali santri.");
      }

      // 3. Memeriksa apakah data wali sudah tersedia.
      const { data: waliLama, error: waliCekError } = await supabase
        .from("wali_santri")
        .select("id")
        .eq("akun_id", authData.user.id)
        .maybeSingle();

      if (waliCekError) {
        throw waliCekError;
      }

      let waliId;

      if (waliLama) {
        // Menggunakan data wali yang sudah ada.
        waliId = waliLama.id;

        // Memperbarui nomor telepon dan alamat wali.
        const { error: updateWaliError } = await supabase
          .from("wali_santri")
          .update({
            nomor_telepon: formData.phone,
            alamat: formData.address,
          })
          .eq("id", waliId);

        if (updateWaliError) {
          throw updateWaliError;
        }
      } else {
        // Membuat data wali jika belum tersedia.
        const { data: waliBaru, error: waliInsertError } =
          await supabase
            .from("wali_santri")
            .insert({
              akun_id: authData.user.id,
              nomor_telepon: formData.phone,
              alamat: formData.address,
            })
            .select("id")
            .single();

        if (waliInsertError) {
          throw waliInsertError;
        }

        waliId = waliBaru.id;
      }

      // 4. Memeriksa apakah pendaftaran santri sudah pernah dikirim.
      const { data: pendaftaranLama, error: pendaftaranCekError } =
        await supabase
          .from("pendaftaran")
          .select("id")
          .eq("wali_id", waliId)
          .eq("nama_santri", formData.studentName.trim())
          .maybeSingle();

      if (pendaftaranCekError) {
        throw pendaftaranCekError;
      }

      if (pendaftaranLama) {
        throw new Error(
          "Pendaftaran dengan nama santri tersebut sudah tersedia."
        );
      }

      // 5. Menyimpan data calon santri.
      const { error: pendaftaranError } = await supabase
        .from("pendaftaran")
        .insert({
          wali_id: waliId,
          nama_santri: formData.studentName.trim(),
          jenis_kelamin: formData.gender,
          tempat_lahir: formData.birthPlace,
          tanggal_lahir: formData.birthDate,
          sekolah: formData.school,
          alamat: formData.address,
          program: formData.program,
          status: "Menunggu",
          nama_wali: namaWali,
          hubungan_wali: formData.relationship,
          no_hp_wali: formData.phone,
          email_wali: email,
        });

      if (pendaftaranError) {
        throw pendaftaranError;
      }

      // 6. Menampilkan informasi keberhasilan.
      setSuccessMessage(
        "Pendaftaran berhasil dikirim! Silakan tunggu " +
        "proses pemeriksaan dari pihak admin Pondok Tahfidz Ar-Rahman."
      );

      setCurrentStep(4);

    } catch (error) {
      console.error("Kesalahan pendaftaran:", error);

      alert(
        "Pendaftaran belum berhasil disimpan.\n\n" +
        error.message
      );

    } finally {
      setIsSubmitting(false);
    }
  }

  // Tampilan setelah pendaftaran berhasil.
  if (currentStep === 4) {
    return (
      <div className="registration-form">
        <div className="form-section">
          <h3>Pendaftaran Berhasil!</h3>
          <p>{successMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <form
      className="registration-form"
      onSubmit={(event) => event.preventDefault()}
    >
      {/* Tahap 1: Data calon santri. */}
      {currentStep === 1 && (
        <div className="form-section">
          <h3>Data Calon Santri</h3>
          <p>Silakan isi informasi calon santri dengan benar.</p>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="studentName">Nama Lengkap</label>
              <input
                type="text"
                id="studentName"
                name="studentName"
                value={formData.studentName}
                onChange={handleChange}
                placeholder="Masukkan nama lengkap"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="gender">Jenis Kelamin</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
              >
                <option value="">Pilih jenis kelamin</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="birthPlace">Tempat Lahir</label>
              <input
                type="text"
                id="birthPlace"
                name="birthPlace"
                value={formData.birthPlace}
                onChange={handleChange}
                placeholder="Masukkan tempat lahir"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="birthDate">Tanggal Lahir</label>
              <input
                type="date"
                id="birthDate"
                name="birthDate"
                value={formData.birthDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="school">Asal Sekolah</label>
              <input
                type="text"
                id="school"
                name="school"
                value={formData.school}
                onChange={handleChange}
                placeholder="Masukkan asal sekolah"
                required
              />
            </div>

            <div className="form-group form-group-full">
              <label htmlFor="address">Alamat Lengkap</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows="3"
                placeholder="Masukkan alamat lengkap"
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="form-button"
              onClick={handleNext}
            >
              Lanjutkan
            </button>
          </div>
        </div>
      )}

      {/* Tahap 2: Data akun dan program. */}
      {currentStep === 2 && (
        <div className="form-section">
          <h3>Data Akun dan Program</h3>
          <p>Lengkapi informasi akun dan program pembelajaran.</p>

          <div className="form-grid">
            <div className="form-group form-group-full">
              <label htmlFor="registrantType">
                Pendaftaran Dilakukan Oleh
              </label>

              <select
                id="registrantType"
                name="registrantType"
                value={formData.registrantType}
                onChange={handleChange}
                required
              >
                <option value="">Pilih siapa yang mendaftar</option>
                <option value="Diri sendiri">Diri sendiri</option>
                <option value="Orang tua/Wali">Orang tua/Wali</option>
              </select>
            </div>

            {formData.registrantType === "Orang tua/Wali" && (
              <>
                <div className="form-group">
                  <label htmlFor="guardianName">
                    Nama Penanggung Jawab
                  </label>

                  <input
                    type="text"
                    id="guardianName"
                    name="guardianName"
                    value={formData.guardianName}
                    onChange={handleChange}
                    placeholder="Masukkan nama penanggung jawab"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="relationship">
                    Hubungan dengan Calon Santri
                  </label>

                  <select
                    id="relationship"
                    name="relationship"
                    value={formData.relationship}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih hubungan</option>
                    <option value="Ayah">Ayah</option>
                    <option value="Ibu">Ibu</option>
                    <option value="Wali">Wali</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="phone">Nomor WhatsApp</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Contoh: 081234567890"
                pattern="[0-9]{10,15}"
                title="Masukkan nomor WhatsApp 10 sampai 15 digit."
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Aktif</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="nama@email.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password Akun</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Masukkan password akun yang sudah terdaftar"
                minLength={8}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">
                Konfirmasi Password
              </label>

              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Ulangi password"
                minLength={8}
                required
              />
            </div>

            <div className="form-group form-group-full">
              <label htmlFor="program">Program Pilihan</label>
              <select
                id="program"
                name="program"
                value={formData.program}
                onChange={handleChange}
                required
              >
                <option value="">Pilih program pembelajaran</option>
                <option value="Tahsin">Program Tahsin</option>
                <option value="Tahfidz">Program Tahfidz</option>
              </select>
            </div>
          </div>

          <div className="form-actions form-actions-between">
            <button
              type="button"
              className="form-button form-button-secondary"
              onClick={handleBack}
            >
              Kembali
            </button>

            <button
              type="button"
              className="form-button"
              onClick={handleNext}
            >
              Lanjutkan
            </button>
          </div>
        </div>
      )}

      {/* Tahap 3: Konfirmasi data. */}
      {currentStep === 3 && (
        <div className="form-section">
          <h3>Konfirmasi Data Pendaftaran</h3>
          <p>
            Periksa kembali informasi berikut sebelum mengirim pendaftaran.
          </p>

          <div className="confirmation-section">
            <h4>Data Calon Santri</h4>
            <p><strong>Nama Lengkap:</strong> {formData.studentName}</p>
            <p><strong>Jenis Kelamin:</strong> {formData.gender}</p>
            <p><strong>Tempat Lahir:</strong> {formData.birthPlace}</p>
            <p><strong>Tanggal Lahir:</strong> {formData.birthDate}</p>
            <p><strong>Asal Sekolah:</strong> {formData.school}</p>
            <p><strong>Alamat:</strong> {formData.address}</p>
          </div>

          <div className="confirmation-section">
            <h4>Data Akun dan Penanggung Jawab</h4>
            <p>
              <strong>Pendaftaran Dilakukan Oleh:</strong>{" "}
              {formData.registrantType}
            </p>
            <p>
              <strong>Nama Penanggung Jawab:</strong>{" "}
              {formData.guardianName}
            </p>
            <p>
              <strong>Hubungan:</strong> {formData.relationship}
            </p>
            <p><strong>Nomor WhatsApp:</strong> {formData.phone}</p>
            <p><strong>Email:</strong> {formData.email}</p>
            <p><strong>Password:</strong> Tidak ditampilkan demi keamanan.</p>
          </div>

          <div className="confirmation-section">
            <h4>Program Pembelajaran</h4>
            <p><strong>Program Pilihan:</strong> {formData.program}</p>
          </div>

          <div className="form-actions form-actions-between">
            <button
              type="button"
              className="form-button form-button-secondary"
              onClick={handleBack}
              disabled={isSubmitting}
            >
              Kembali
            </button>

            <button
              type="button"
              className="form-button"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Mengirim..." : "Kirim Pendaftaran"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

export default RegistrationForm;