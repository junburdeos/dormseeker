import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search, MapPin, Wallet, BedDouble, ShieldCheck, Heart, Building2 } from "lucide-react";
import { useState } from "react";
import hero from "@/assets/bh1.jpg";
import { useStore } from "@/lib/store";
import { ListingCard } from "@/components/site";
import { ROOM_TYPES } from "@/lib/data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dorm Seeker — Find Your Perfect Place to Stay" },
      { name: "description", content: "Search boarding houses near Philippine schools and workplaces by location, budget and room type." },
      { property: "og:title", content: "Dorm Seeker — Find Your Perfect Place to Stay" },
      { property: "og:description", content: "Find Your Perfect Place to Stay — boarding houses near schools and workplaces." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { listings } = useStore();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [max, setMax] = useState("");
  const [type, setType] = useState("");
  const approved = listings.filter((l) => l.status === "approved");
  const featured = [...approved].sort((a, b) => b.amenities.length - a.amenities.length).slice(0, 3);
  const recent = [...approved].sort((a, b) => b.createdAt - a.createdAt).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden">
        <img src={hero} alt="Boarding house exterior" width={1280} height={832} className="absolute inset-0 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-24 text-primary-foreground md:pt-32">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight md:text-6xl">Find Your Perfect Place to Stay</h1>
          <p className="mt-4 max-w-xl text-lg opacity-90">Boarding houses near your school, workplace, or preferred location — all in one place.</p>
          <form
            onSubmit={(e) => { e.preventDefault(); nav({ to: "/listings", search: { q, max: max ? Number(max) : undefined, type: type || undefined } }); }}
            className="card mt-8 grid gap-2 p-3 text-foreground md:grid-cols-[1.5fr_1fr_1fr_auto]"
          >
            <label className="flex items-center gap-2 px-2"><MapPin className="h-5 w-5 text-primary" /><input className="field border-0 shadow-none" placeholder="City, school or area" value={q} onChange={(e) => setQ(e.target.value)} /></label>
            <label className="flex items-center gap-2 px-2"><Wallet className="h-5 w-5 text-primary" /><input className="field border-0" type="number" min={0} placeholder="Max budget (₱)" value={max} onChange={(e) => setMax(e.target.value)} /></label>
            <label className="flex items-center gap-2 px-2"><BedDouble className="h-5 w-5 text-primary" />
              <select className="field border-0" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">Any room type</option>
                {ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <button className="btn btn-primary"><Search className="h-4 w-4" /> Search</button>
          </form>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/auth" search={{ mode: "login" }} className="btn btn-outline">Login</Link>
            <Link to="/auth" search={{ mode: "register" }} className="btn btn-primary">Create an account</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-12 md:grid-cols-3">
        {[
          { i: Search, t: "Search with filters", d: "Filter by budget, location, room type and amenities." },
          { i: Heart, t: "Save favorites", d: "Shortlist places and compare them later." },
          { i: ShieldCheck, t: "Reviewed listings", d: "Admins review submissions before they go live." },
        ].map(({ i: I, t, d }) => (
          <div key={t} className="card flex gap-4 p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><I className="h-5 w-5" /></span>
            <div><p className="font-bold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
          </div>
        ))}
      </section>

      <Section title="Featured boarding houses" items={featured} />
      <Section title="Recently added" items={recent} />

      <section className="mx-auto mt-12 max-w-6xl px-4">
        <div className="card flex flex-col items-start justify-between gap-4 bg-primary p-8 text-primary-foreground md:flex-row md:items-center">
          <div className="flex items-center gap-4"><Building2 className="h-10 w-10" /><div><p className="text-xl font-bold">Own a boarding house?</p><p className="opacity-90">List your property and reach students and workers nearby.</p></div></div>
          <Link to="/auth" search={{ mode: "register" }} className="btn bg-card text-primary">List your property</Link>
        </div>
      </section>
    </>
  );
}

function Section({ title, items }: { title: string; items: ReturnType<typeof useStore>["listings"] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-8">
      <div className="mb-5 flex items-end justify-between">
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <Link to="/listings" className="text-sm font-semibold text-primary">View all →</Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
    </section>
  );
}
