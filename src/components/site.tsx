import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, Home, MapPin, Users, LogOut, Menu, X, BedDouble } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { peso, type Listing } from "@/lib/data";

export function Header() {
  const { user, logout } = useStore();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const links = (
    <>
      <Link to="/listings" className="btn btn-ghost" activeProps={{ className: "btn btn-ghost text-primary" }}>Browse</Link>
      {user?.role === "user" && <Link to="/dashboard" className="btn btn-ghost">My Dashboard</Link>}
      {user?.role === "owner" && <Link to="/owner" className="btn btn-ghost">Owner Dashboard</Link>}
      {user?.role === "admin" && <Link to="/admin" className="btn btn-ghost">Admin</Link>}
    </>
  );
  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-primary">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground"><Home className="h-5 w-5" /></span>
          <span className="text-foreground">Boarding House <span className="text-primary">Finder</span></span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links}
          {user ? (
            <button className="btn btn-outline ml-2" onClick={() => { logout(); nav({ to: "/" }); }}>
              <LogOut className="h-4 w-4" /> Log out
            </button>
          ) : (
            <>
              <Link to="/auth" search={{ mode: "login" }} className="btn btn-ghost">Login</Link>
              <Link to="/auth" search={{ mode: "register" }} className="btn btn-primary">Register</Link>
            </>
          )}
        </nav>
        <button className="btn btn-ghost md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="flex flex-col gap-1 border-t px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          {links}
          {user ? (
            <button className="btn btn-outline" onClick={() => { logout(); nav({ to: "/" }); }}>Log out</button>
          ) : (
            <div className="flex gap-2">
              <Link to="/auth" search={{ mode: "login" }} className="btn btn-outline flex-1">Login</Link>
              <Link to="/auth" search={{ mode: "register" }} className="btn btn-primary flex-1">Register</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t bg-card">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">Boarding House Finder</p>
        <p className="mt-1">Prototype for demonstration only. All listings, owners and contact details are sample data, not verified real properties.</p>
      </div>
    </footer>
  );
}

export function SampleBadge() {
  return <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning">Prototype data</span>;
}

export function Availability({ slots }: { slots: number }) {
  return slots > 0 ? (
    <span className="whitespace-nowrap rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">{slots} slot{slots > 1 ? "s" : ""} available</span>
  ) : (
    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">Fully occupied</span>
  );
}

export function ListingCard({ l }: { l: Listing }) {
  const { user, isFavorite, toggleFavorite } = useStore();
  const nav = useNavigate();
  const fav = isFavorite(l.id);
  return (
    <div className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
      <Link to="/listings/$id" params={{ id: l.id }} className="block">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img src={l.images[0]} alt={l.name} loading="lazy" width={1280} height={832} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <div className="absolute left-3 top-3"><SampleBadge /></div>
        </div>
      </Link>
      <button
        aria-label="Save to favorites"
        onClick={() => (user ? toggleFavorite(l.id) : nav({ to: "/auth", search: { mode: "login" } }))}
        className="relative float-right -mt-6 mr-4 grid h-11 w-11 place-items-center rounded-full bg-card shadow-card"
      >
        <Heart className={`h-5 w-5 ${fav ? "fill-destructive text-destructive" : "text-muted-foreground"}`} />
      </button>
      <Link to="/listings/$id" params={{ id: l.id }} className="block p-4 pt-3">
        <h3 className="font-bold">{l.name}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{l.city} · near {l.nearby}</p>
        <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><BedDouble className="h-3.5 w-3.5" />{l.roomType}</span>
          <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{l.capacity} pax</span>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <p><span className="text-xl font-extrabold text-primary">{peso(l.price)}</span><span className="text-xs text-muted-foreground"> /month</span></p>
          <Availability slots={l.slots} />
        </div>
      </Link>
    </div>
  );
}

export function StatusPill({ s }: { s: string }) {
  const cls = s === "approved" ? "bg-success-soft text-success" : s === "pending" ? "bg-warning-soft text-warning" : "bg-muted text-destructive";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>{s}</span>;
}
