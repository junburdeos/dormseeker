import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { RequireRole } from "@/components/guard";
import { peso } from "@/lib/data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "My Dashboard — Dorm Seeker" },
      { name: "description", content: "Your profile and saved boarding houses." },
      { property: "og:title", content: "My Dashboard — Dorm Seeker" },
      { property: "og:description", content: "Your profile and saved boarding houses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <RequireRole role="user"><Dashboard /></RequireRole>,
});

function Dashboard() {
  const { user, favorites, listings, toggleFavorite, updateProfile, logout } = useStore();
  const nav = useNavigate();
  const [edit, setEdit] = useState(false);
  const [p, setP] = useState({ name: user!.name, phone: user!.phone });
  const saved = listings.filter((l) => (favorites[user!.id] ?? []).includes(l.id));

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[320px_1fr]">
      <aside className="card h-fit p-6">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">{user!.name[0]}</div>
        {edit ? (
          <form className="mt-4 space-y-2" onSubmit={(e) => { e.preventDefault(); updateProfile(p); setEdit(false); toast.success("Profile updated"); }}>
            <input className="field" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} required />
            <input className="field" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} required />
            <div className="flex gap-2"><button className="btn btn-primary flex-1">Save</button><button type="button" className="btn btn-outline" onClick={() => setEdit(false)}>Cancel</button></div>
          </form>
        ) : (
          <div className="mt-4 space-y-1 text-sm">
            <p className="text-lg font-bold">{user!.name}</p>
            <p className="text-muted-foreground">{user!.email}</p>
            <p className="text-muted-foreground">{user!.phone}</p>
            <button className="btn btn-outline mt-4 w-full" onClick={() => setEdit(true)}>Update profile</button>
          </div>
        )}
        <button className="btn btn-ghost mt-2 w-full text-destructive" onClick={() => { logout(); nav({ to: "/" }); }}>Log out</button>
      </aside>
      <section>
        <h1 className="text-2xl font-extrabold">Saved boarding houses ({saved.length})</h1>
        {saved.length === 0 ? (
          <div className="card mt-4 p-10 text-center text-muted-foreground">No favorites yet. <Link to="/listings" className="font-semibold text-primary">Browse listings</Link></div>
        ) : (
          <div className="mt-4 space-y-3">
            {saved.map((l) => (
              <div key={l.id} className="card flex items-center gap-4 p-3">
                <img src={l.images[0]} alt="" loading="lazy" className="h-20 w-28 rounded-xl object-cover" />
                <Link to="/listings/$id" params={{ id: l.id }} className="min-w-0 flex-1">
                  <p className="truncate font-bold">{l.name}</p>
                  <p className="text-sm text-muted-foreground">{l.city} · {l.roomType}</p>
                  <p className="font-bold text-primary">{peso(l.price)}/mo</p>
                </Link>
                <button className="btn btn-ghost text-destructive" aria-label="Remove" onClick={() => { toggleFavorite(l.id); toast("Removed from favorites"); }}><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
