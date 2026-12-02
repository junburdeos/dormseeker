import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { SlidersHorizontal } from "lucide-react";
import { useStore } from "@/lib/store";
import { ListingCard } from "@/components/site";
import { AMENITIES, ROOM_TYPES } from "@/lib/data";

const schema = z.object({
  q: z.string().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  type: z.string().optional(),
  am: z.array(z.string()).optional(),
  sort: z.enum(["newest", "low", "high"]).optional(),
});

export const Route = createFileRoute("/listings/")({
  validateSearch: schema,
  head: () => ({
    meta: [
      { title: "Browse Boarding Houses — Dorm Seeker" },
      { name: "description", content: "Filter boarding houses by budget, location, room type and amenities." },
      { property: "og:title", content: "Browse Boarding Houses — Dorm Seeker" },
      { property: "og:description", content: "Filter boarding houses by budget, location, room type and amenities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Listings,
});

function Listings() {
  const s = Route.useSearch();
  const nav = useNavigate({ from: "/listings/" });
  const { listings } = useStore();
  const set = (p: Partial<z.infer<typeof schema>>) => nav({ search: (old) => ({ ...old, ...p }), replace: true });
  const q = (s.q ?? "").toLowerCase();
  const am = s.am ?? [];

  const results = listings
    .filter((l) => l.status === "approved")
    .filter((l) => !q || [l.name, l.city, l.address, l.nearby].join(" ").toLowerCase().includes(q))
    .filter((l) => s.min == null || l.price >= s.min)
    .filter((l) => s.max == null || l.price <= s.max)
    .filter((l) => !s.type || l.roomType === s.type)
    .filter((l) => am.every((a) => l.amenities.includes(a)))
    .sort((a, b) => (s.sort === "low" ? a.price - b.price : s.sort === "high" ? b.price - a.price : b.createdAt - a.createdAt));

  const num = (v: string) => (v === "" ? undefined : Number(v));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Boarding houses</h1>
      <p className="text-muted-foreground">{results.length} result{results.length !== 1 && "s"}{s.q ? ` for “${s.q}”` : ""}</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="card h-fit space-y-5 p-5 lg:sticky lg:top-20">
          <p className="flex items-center gap-2 font-bold"><SlidersHorizontal className="h-4 w-4" /> Filters</p>
          <div><label className="text-sm font-semibold">Location</label><input className="field mt-1" placeholder="City, school or area" value={s.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} /></div>
          <div>
            <label className="text-sm font-semibold">Budget (₱/month)</label>
            <div className="mt-1 flex gap-2">
              <input className="field" type="number" placeholder="Min" value={s.min ?? ""} onChange={(e) => set({ min: num(e.target.value) })} />
              <input className="field" type="number" placeholder="Max" value={s.max ?? ""} onChange={(e) => set({ max: num(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold">Room type</label>
            <select className="field mt-1" value={s.type ?? ""} onChange={(e) => set({ type: e.target.value || undefined })}>
              <option value="">Any</option>
              {ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold">Amenities</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {AMENITIES.map((a) => {
                const on = am.includes(a);
                return (
                  <button key={a} onClick={() => set({ am: on ? am.filter((x) => x !== a) : [...am, a] })}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}>
                    {a}
                  </button>
                );
              })}
            </div>
          </div>
          <button className="btn btn-outline w-full" onClick={() => nav({ search: {}, replace: true })}>Clear filters</button>
        </aside>
        <div>
          <div className="mb-4 flex justify-end">
            <select className="field w-auto" value={s.sort ?? "newest"} onChange={(e) => set({ sort: e.target.value as "newest" })}>
              <option value="newest">Newest listings</option>
              <option value="low">Lowest price</option>
              <option value="high">Highest price</option>
            </select>
          </div>
          {results.length ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{results.map((l) => <ListingCard key={l.id} l={l} />)}</div>
          ) : (
            <div className="card p-10 text-center text-muted-foreground">No boarding houses match your filters. Try widening your budget or clearing filters.</div>
          )}
        </div>
      </div>
    </div>
  );
}
