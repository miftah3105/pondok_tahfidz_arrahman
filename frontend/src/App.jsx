import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ==========================================
// IMPORT HALAMAN AUTENTIKASI
// ==========================================
import LoginPage from "./pages/auth/LoginPage";

// ==========================================
// IMPORT HALAMAN PUBLIK
// ==========================================
import HomePage from "./pages/public/HomePage";
import ProfilPage from "./pages/public/ProfilPage";
import ProgramPage from "./pages/public/ProgramPage";
import KegiatanPage from "./pages/public/KegiatanPage";
import GaleriPage from "./pages/public/GaleriPage";
import KontakPage from "./pages/public/KontakPage";
import PendaftaranPublik from "./pages/public/PendaftaranPage";

// ==========================================
// IMPORT HALAMAN ADMIN
// ==========================================
import AdminDashboard from "./pages/admin/AdminDashboard";
import PendaftaranAdmin from "./pages/admin/PendaftaranPage";
import DetailPendaftaran from "./pages/admin/DetailPendaftaran";
import SantriPage from "./pages/admin/SantriPage";
import DetailSantri from "./pages/admin/DetailSantri";
import TagihanPage from "./pages/admin/TagihanPage";
import TransaksiPage from "./pages/admin/TransaksiPage";
import KontenPage from "./pages/admin/KontenPage";
import LaporanPage from "./pages/admin/LaporanPage";

// ==========================================
// IMPORT HALAMAN WALI SANTRI
// ==========================================
import DashboardWali from "./pages/wali/DashboardWali";
import DataSantriWali from "./pages/wali/DataSantriWali";
import TagihanWali from "./pages/wali/TagihanWali";
import RiwayatPembayaranWali from "./pages/wali/RiwayatPembayaranWali";
import ProfilWali from "./pages/wali/ProfilWali";
import PendaftaranSantriWali from "./pages/wali/PendaftaranSantriWali";

// ==========================================
// IMPORT LAYOUT
// ==========================================
import PublicLayout from "./components/layout/PublicLayout";
import AdminLayout from "./components/layout/AdminLayout";
import WaliLayout from "./components/layout/WaliLayout";

// ==========================================
// IMPORT AUTENTIKASI
// ==========================================
import ProtectedRoute from "./components/common/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* ==================================
              WEBSITE PUBLIK
          ================================== */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />

            <Route path="/profil" element={<ProfilPage />} />

            <Route path="/program" element={<ProgramPage />} />

            <Route path="/kegiatan" element={<KegiatanPage />} />

            <Route path="/galeri" element={<GaleriPage />} />

            <Route path="/kontak" element={<KontakPage />} />

            <Route
              path="/pendaftaran"
              element={<PendaftaranPublik />}
            />
          </Route>


          {/* ==================================
              LOGIN
          ================================== */}
          <Route
            path="/login"
            element={<LoginPage />}
          />


          {/* ==================================
              ADMIN PANEL
              Hanya dapat diakses oleh admin
          ================================== */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminLayout />}>

              <Route
                index
                element={<AdminDashboard />}
              />

              <Route
                path="pendaftaran"
                element={<PendaftaranAdmin />}
              />

              <Route
                path="pendaftaran/:id"
                element={<DetailPendaftaran />}
              />

              <Route
                path="santri"
                element={<SantriPage />}
              />

              <Route
                path="santri/:id"
                element={<DetailSantri />}
              />

              <Route
                path="tagihan"
                element={<TagihanPage />}
              />

              <Route
                path="transaksi"
                element={<TransaksiPage />}
              />

              <Route
                path="laporan"
                element={<LaporanPage />}
              />

              <Route
                path="konten"
                element={<KontenPage />}
              />

            </Route>
          </Route>


          {/* ==================================
              PORTAL WALI SANTRI
              Hanya dapat diakses oleh wali
          ================================== */}
          <Route element={<ProtectedRoute allowedRoles={["wali"]} />}>
            <Route path="/wali" element={<WaliLayout />}>

              <Route
                index
                element={<DashboardWali />}
              />

              <Route
                path="santri"
                element={<DataSantriWali />}
              />

              <Route
                path="pendaftaran"
                element={<PendaftaranSantriWali />}
              />

              <Route
                path="tagihan"
                element={<TagihanWali />}
              />

              <Route
                path="pembayaran"
                element={<RiwayatPembayaranWali />}
              />

              <Route
                path="profil"
                element={<ProfilWali />}
              />

            </Route>
          </Route>


          {/* ==================================
              HALAMAN TIDAK DITEMUKAN
          ================================== */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
