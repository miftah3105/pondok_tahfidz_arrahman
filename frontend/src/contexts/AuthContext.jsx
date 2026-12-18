import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../config/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [akun, setAkun] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadUser(session) {
    if (!session?.user) {
      setUser(null);
      setAkun(null);
      setLoading(false);
      return;
    }

    setUser(session.user);

    const { data, error } = await supabase
      .from("akun")
      .select("id, nama_lengkap, email, peran, status_aktif")
      .eq("id", session.user.id)
      .single();

    if (error) {
      console.error("Gagal mengambil data akun:", error.message);
      setAkun(null);
    } else {
      setAkun(data);
    }

    setLoading(false);
  }

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        console.error("Gagal memeriksa sesi:", error.message);
        setLoading(false);
        return;
      }

      await loadUser(data.session);
    }

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "SIGNED_OUT") {
        setUser(null);
        setAkun(null);
        setLoading(false);
        return;
      }

      if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        setLoading(true);

        setTimeout(() => {
          if (active) {
            loadUser(session);
          }
        }, 0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        akun,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}