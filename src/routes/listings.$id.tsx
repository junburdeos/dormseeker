import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Check, Heart, MapPin, Phone, Mail, Users, BedDouble, ScrollText } from "lucide-react";
import { useStore } from "@/lib/store";
import { Availability, SampleBadge } from "@/components/site";
import { peso } from "@/lib/data";

export const Route = createFileRoute("/listings/$id")({
  head: () => ({
    meta: [
      { title: "Boarding House Details — Dorm Seeker" },
      { name: "description", content: "Photos, rent, amenities, house rules and owner contact for this boarding house." },
      { property: "og:title", content: "Boarding House Details — Dorm Seeker" },
      { property: "og:description", content: "Photos, rent, amenities, house rules and owner contact." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const { listings, users, user, isFavorite, toggleFavorite } = useStore();
  const nav = useNavigate();
  const l = listings.find((x) => x.id === id);
  const [img, setImg] = useState(0);
  const [showContact, setShowContact] = useState(false);

  if (!l) return <div className="mx-auto max-w-6xl px-4 py-20 text-center"><p className="text-lg font-semibold">Listing not found.</p><Link to="/listings" className="btn btn-primary mt-4">Back to listings</Link></div>;
  const owner = users.find((u) => u.id === l.ownerId);
  const fav = isFavorite(l.id);
  const d = 0.01;
  const map = `https://www.openstreetmap.org/export/embed.html?bbox=${l.lng - d},${l.lat - d},${l.lng + d},${l.lat + d}&layer=mapnik&marker=${l.lat},${l.lng}`;

  const onFav = () => {
    if (!user) { toast.info("Log in to save favorites"); nav({ to: "/auth", search: { mode: "login", redirect: `/listings/${l.id}` } }); return; }
    toggleFavorite(l.id);
    toast.success(fav ? "Removed from favorites" : "Saved to favorites");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/listings" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-primary"><ArrowLeft className="h-4 w-4" /> Back to listings</Link>
      <div className="grid gap-3 md:grid-cols-[3fr_1fr]">
        <img src={l.images[img]} alt={l.name} width={1280} height={832} className="aspect-[16/10] w-full rounded-2xl object-cover" />
        <div className="grid grid-cols-4 gap-3 md:grid-cols-1">
          {l.images.slice(0, 4).map((src, i) => (
            <button key={i} onClick={() => setImg(i)} className={`overflow-hidden rounded-xl ring-2 ${i === img ? "ring-primary" : "ring-transparent"}`}>
              <img src={src} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2"><SampleBadge /><Availability slots={l.slots} /></div>
            <h1 className="mt-2 text-3xl font-extrabold">{l.name}</h1>
            <p className="mt-1 flex items-center gap-1 text-muted-foreground"><MapPin className="h-4 w-4" />{l.address}</p>
            <p className="mt-4">{l.description}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <span className="flex items-center gap-1"><BedDouble className="h-4 w-4 text-primary" />{l.roomType}</span>
              <span className="flex items-center gap-1"><Users className="h-4 w-4 text-primary" />Room capacity: {l.capacity}</span>
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-primary" />Near {l.nearby}</span>
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold">Amenities</h2>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{l.amenities.map((a) => <span key={a} className="flex items-center gap-2 rounded-xl bg-primary-soft px-3 py-2 text-sm font-medium text-accent-foreground"><Check className="h-4 w-4" />{a}</span>)}</div>
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold"><ScrollText className="h-5 w-5" /> House rules</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">{l.rules.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
          <div>
            <h2 className="text-xl font-bold">Location</h2>
            <iframe title="Map" src={map} className="mt-3 h-72 w-full rounded-2xl border" loading="lazy" />
          </div>
        </div>

        <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-20">
          <p><span className="text-3xl font-extrabold text-primary">{peso(l.price)}</span><span className="text-muted-foreground"> /month</span></p>
          <button className="btn btn-primary w-full" onClick={() => setShowContact(!showContact)}><Phone className="h-4 w-4" /> Contact Owner</button>
          <button className="btn btn-outline w-full" onClick={onFav}><Heart className={`h-4 w-4 ${fav ? "fill-destructive text-destructive" : ""}`} /> {fav ? "Saved to Favorites" : "Save to Favorites"}</button>
          {owner && (
            <div className={`rounded-xl bg-muted p-4 text-sm ${showContact ? "" : "opacity-80"}`}>
              <p className="font-bold">{owner.name}</p>
              <p className="text-muted-foreground">Property owner (sample)</p>
              {showContact ? (
                <div className="mt-3 space-y-1">
                  <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" />{owner.phone}</p>
                  <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />{owner.email}</p>
                </div>
              ) : <p className="mt-2 text-xs text-muted-foreground">Tap “Contact Owner” to reveal details.</p>}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
