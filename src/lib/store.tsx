import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SEED_LISTINGS, SEED_USERS, type Listing, type User } from "./data";

interface State {
  users: User[];
  listings: Listing[];
  favorites: Record<string, string[]>;
  currentUserId: string | null;
}

const KEY = "bhf-prototype-v2-cabadbaran";
const initial: State = { users: SEED_USERS, listings: SEED_LISTINGS, favorites: { u1: ["l2"] }, currentUserId: null };

interface Store extends State {
  user: User | null;
  login: (email: string, password: string) => string | null;
  register: (u: Omit<User, "id" | "active">) => string | null;
  logout: () => void;
  updateProfile: (p: Partial<User>) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  saveListing: (l: Listing) => void;
  removeListing: (id: string) => void;
  setUserActive: (id: string, active: boolean) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(s));
  }, [s, loaded]);

  const user = s.users.find((u) => u.id === s.currentUserId) ?? null;

  const store: Store = {
    ...s,
    user,
    login: (email, password) => {
      const u = s.users.find((x) => x.email.toLowerCase() === email.toLowerCase().trim());
      if (!u || u.password !== password) return "Incorrect email or password.";
      if (!u.active) return "This account has been deactivated by an administrator.";
      setS({ ...s, currentUserId: u.id });
      return null;
    },
    register: (data) => {
      if (s.users.some((x) => x.email.toLowerCase() === data.email.toLowerCase())) return "An account with this email already exists.";
      const u: User = { ...data, id: "u" + Date.now(), active: true };
      setS({ ...s, users: [...s.users, u], currentUserId: u.id });
      return null;
    },
    logout: () => setS({ ...s, currentUserId: null }),
    updateProfile: (p) => setS({ ...s, users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, ...p } : u)) }),
    toggleFavorite: (id) => {
      if (!user) return;
      const cur = s.favorites[user.id] ?? [];
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      setS({ ...s, favorites: { ...s.favorites, [user.id]: next } });
    },
    isFavorite: (id) => !!user && (s.favorites[user.id] ?? []).includes(id),
    saveListing: (l) =>
      setS({ ...s, listings: s.listings.some((x) => x.id === l.id) ? s.listings.map((x) => (x.id === l.id ? l : x)) : [l, ...s.listings] }),
    removeListing: (id) => setS({ ...s, listings: s.listings.filter((x) => x.id !== id) }),
    setUserActive: (id, active) => setS({ ...s, users: s.users.map((u) => (u.id === id ? { ...u, active } : u)) }),
    reset: () => setS(initial),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside provider");
  return c;
}
