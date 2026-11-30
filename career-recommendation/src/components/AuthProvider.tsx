import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { api, type User, type Fav } from "../lib/api";
import AuthModal from "./AuthModal";

const Account = createContext<{
  user: User | null;
  favorites: Fav[];
  ready: boolean;
  revision: number;
  busy: boolean;
  openLogin: (note?: string) => void;
  toggle: (fav: Fav) => Promise<void>;
  logout: () => Promise<void>;
}>(null!);
export const useAccount = () => useContext(Account);
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<Fav[]>([]);
  const [ready, setReady] = useState(false);
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<string | null>(null);
  const generation = useRef(0);
  const locked = useRef(false);
  useEffect(() => {
    const refresh = async () => {
      const current = ++generation.current;
      setUser(null);
      setFavorites([]);
      setReady(false);
      setError("");
      setRevision(current);
      try {
        const account = await api.getUser();
        if (generation.current !== current) return;
        setUser(account);
        const saved = account ? await api.listFavorites() : [];
        if (generation.current === current) setFavorites(saved);
      } catch (e) {
        if (generation.current === current) setError((e as Error).message);
      } finally {
        if (generation.current === current) setReady(true);
      }
    };
    refresh();
    window.addEventListener("career-auth", refresh);
    return () => {
      generation.current++;
      window.removeEventListener("career-auth", refresh);
    };
  }, []);
  const openLogin = (note = "") => {
    window.dispatchEvent(new Event("career-login"));
    setModal(note);
  };
  const toggle = async (fav: Fav) => {
    if (locked.current) return;
    const current = generation.current;
    locked.current = true;
    setBusy(true);
    try {
      const next = await api.toggleFavorite(fav);
      if (current === generation.current) setFavorites(next);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  return (
    <Account.Provider
      value={{
        user,
        favorites,
        ready,
        revision,
        busy,
        openLogin,
        toggle,
        logout: () => api.signOut(),
      }}
    >
      {error && (
        <p className="validation" role="alert">
          {error}
        </p>
      )}
      {children}
      {modal !== null && <AuthModal note={modal} onClose={() => setModal(null)} />}
    </Account.Provider>
  );
}
