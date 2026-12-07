import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Upload, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { RequireRole } from "@/components/guard";
import { StatusPill } from "@/components/site";
import { AMENITIES, IMAGES, ROOM_TYPES, peso, type Listing } from "@/lib/data";
import { prepareListingForReview } from "@/lib/listing-review";

export const Route = createFileRoute("/owner")({
  head: () => ({
    meta: [
      { title: "Owner Dashboard — Dorm Seeker" },
      { name: "description", content: "Add and manage your boarding house listings." },
      { property: "og:title", content: "Owner Dashboard — Dorm Seeker" },
      { property: "og:description", content: "Add and manage your boarding house listings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <RequireRole role="owner"><Owner /></RequireRole>,
});

const blank = (ownerId: string): Listing => ({
  id: "", name: "", city: "", address: "", nearby: "", price: 3000, roomType: "Shared Room", capacity: 2, slots: 1,
  amenities: [], rules: ["No smoking inside rooms"], description: "", images: [], lat: 14.5995, lng: 120.9842,
  ownerId, status: "pending", createdAt: 0,
});

function Owner() {
  const { user, listings, saveListing, removeListing } = useStore();
  const mine = listings.filter((l) => l.ownerId === user!.id);
  const [form, setForm] = useState<Listing | null>(null);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold">My properties</h1><p className="text-muted-foreground">{mine.length} listing(s) · new and edited listings are reviewed by an admin</p></div>
        <button className="btn btn-primary" onClick={() => setForm(blank(user!.id))}><Plus className="h-4 w-4" /> Add listing</button>
      </div>

      {form && <ListingForm initial={form} onCancel={() => setForm(null)} onSave={(l) => { saveListing(l); setForm(null); toast.success("Listing submitted for review"); }} />}

      <div className="mt-6 grid gap-4">
        {mine.map((l) => (
          <div key={l.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <img src={l.images[0] ?? IMAGES[0]} alt="" loading="lazy" className="h-24 w-full rounded-xl object-cover sm:w-36" />
            <div className="flex-1">
              <div className="flex items-center gap-2"><p className="font-bold">{l.name}</p><StatusPill s={l.status} /></div>
              <p className="text-sm text-muted-foreground">{l.address}</p>
              {l.status === "rejected" && (
                <div role="note" className="mt-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm">
                  <p className="font-semibold text-destructive">Admin feedback</p>
                  <p className="mt-1">{l.rejectionReason ?? "No reason was provided. Edit your listing and submit it for review again."}</p>
                </div>
              )}
              <p className="text-sm"><span className="font-bold text-primary">{peso(l.price)}</span>/mo · {l.roomType} · {l.slots} slot(s)</p>
            </div>
            <div className="flex gap-2">
              {l.status === "approved" && <Link to="/listings/$id" params={{ id: l.id }} className="btn btn-ghost">View</Link>}
              <button className="btn btn-outline" onClick={() => setForm(l)}><Pencil className="h-4 w-4" /> Edit</button>
              <button className="btn btn-ghost text-destructive" onClick={() => { if (confirm("Remove this listing?")) { removeListing(l.id); toast("Listing removed"); } }}><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ListingForm({ initial, onSave, onCancel }: { initial: Listing; onSave: (l: Listing) => void; onCancel: () => void }) {
  const [l, setL] = useState<Listing>(initial);
  const [otherAmenity, setOtherAmenity] = useState("");
  const [showOtherAmenity, setShowOtherAmenity] = useState(false);
  const up = (p: Partial<Listing>) => setL({ ...l, ...p });
  const addOtherAmenity = () => {
    const value = otherAmenity.trim();
    if (!value) return;
    const amenity = AMENITIES.find((known) => known.toLowerCase() === value.toLowerCase()) ?? value;
    if (!l.amenities.some((existing) => existing.toLowerCase() === amenity.toLowerCase())) {
      up({ amenities: [...l.amenities, amenity] });
    }
    setOtherAmenity("");
  };

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((f) => {
      const r = new FileReader();
      r.onload = () => setL((cur) => ({ ...cur, images: [...cur.images, r.result as string] }));
      r.readAsDataURL(f);
    });
  };

  return (
    <form className="card mt-6 grid gap-4 p-6 md:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      onSave(prepareListingForReview({ ...l, id: l.id || "l" + Date.now(), createdAt: l.createdAt || Date.now(), images: l.images.length ? l.images : IMAGES }));
    }}>
      <h2 className="text-xl font-bold md:col-span-2">{initial.id ? "Edit listing" : "New listing"}</h2>
      <Field label="Property name"><input required className="field" value={l.name} onChange={(e) => up({ name: e.target.value })} /></Field>
      <Field label="City"><input required className="field" value={l.city} onChange={(e) => up({ city: e.target.value })} /></Field>
      <Field label="Full address"><input required className="field" value={l.address} onChange={(e) => up({ address: e.target.value })} /></Field>
      <Field label="Nearby school / landmark"><input required className="field" value={l.nearby} onChange={(e) => up({ nearby: e.target.value })} /></Field>
      <Field label="Monthly rent (₱)"><input required type="number" min={0} className="field" value={l.price} onChange={(e) => up({ price: Number(e.target.value) })} /></Field>
      <Field label="Room type"><select className="field" value={l.roomType} onChange={(e) => up({ roomType: e.target.value })}>{ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
      <Field label="Room capacity"><input type="number" min={1} className="field" value={l.capacity} onChange={(e) => up({ capacity: Number(e.target.value) })} /></Field>
      <Field label="Available slots"><input type="number" min={0} className="field" value={l.slots} onChange={(e) => up({ slots: Number(e.target.value) })} /></Field>
      <div className="md:col-span-2"><Field label="Description"><textarea className="field min-h-20" value={l.description} onChange={(e) => up({ description: e.target.value })} /></Field></div>
      <div className="md:col-span-2"><Field label="House rules (one per line)"><textarea className="field min-h-20" value={l.rules.join("\n")} onChange={(e) => up({ rules: e.target.value.split("\n").filter(Boolean) })} /></Field></div>
      <div className="md:col-span-2">
        <p className="mb-2 text-sm font-semibold">Amenities</p>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map((a) => {
            const on = l.amenities.includes(a);
            return <button type="button" key={a} onClick={() => up({ amenities: on ? l.amenities.filter((x) => x !== a) : [...l.amenities, a] })} className={`rounded-full border px-3 py-1 text-xs font-semibold ${on ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>{a}</button>;
          })}
          <button type="button" aria-expanded={showOtherAmenity} onClick={() => setShowOtherAmenity((open) => !open)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${showOtherAmenity ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>
            Other
          </button>
        </div>
        {showOtherAmenity && (
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              aria-label="Custom amenity"
              className="field flex-1"
              placeholder="Enter an amenity not listed"
              value={otherAmenity}
              onChange={(e) => setOtherAmenity(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addOtherAmenity(); } }}
            />
            <button type="button" className="btn btn-outline" disabled={!otherAmenity.trim()} onClick={addOtherAmenity}>Add amenity</button>
          </div>
        )}
        {l.amenities.some((amenity) => !AMENITIES.some((known) => known === amenity)) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {l.amenities.filter((amenity) => !AMENITIES.some((known) => known === amenity)).map((amenity) => (
              <button
                type="button"
                key={amenity}
                aria-label={`Remove custom amenity ${amenity}`}
                onClick={() => up({ amenities: l.amenities.filter((item) => item !== amenity) })}
                className="inline-flex items-center gap-1 rounded-full border border-primary bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
              >
                {amenity}<X aria-hidden="true" className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="md:col-span-2">
        <p className="mb-2 text-sm font-semibold">Photos</p>
        <div className="flex flex-wrap gap-3">
          {l.images.map((src, i) => (
            <button type="button" key={i} onClick={() => up({ images: l.images.filter((_, j) => j !== i) })} title="Remove photo" className="relative">
              <img src={src} alt="" className="h-20 w-28 rounded-xl object-cover" />
            </button>
          ))}
          <label className="grid h-20 w-28 cursor-pointer place-items-center rounded-xl border-2 border-dashed text-xs text-muted-foreground hover:border-primary">
            <span className="flex flex-col items-center"><Upload className="h-4 w-4" />Upload</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
          </label>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Click a photo to remove it. If none are uploaded, sample photos are used.</p>
      </div>
      <div className="flex gap-2 md:col-span-2"><button className="btn btn-primary">Submit for review</button><button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-semibold">{label}</span>{children}</label>;
}
