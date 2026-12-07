import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Users, Building2, Home, Clock, Check, X, Trash2, RotateCcw } from "lucide-react";
import { useStore } from "@/lib/store";
import { RequireRole } from "@/components/guard";
import { StatusPill } from "@/components/site";
import { peso } from "@/lib/data";
import { approveListing, rejectListing } from "@/lib/listing-review";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Dorm Seeker" },
      { name: "description", content: "Review listings and manage user accounts." },
      { property: "og:title", content: "Admin Dashboard — Dorm Seeker" },
      { property: "og:description", content: "Review listings and manage user accounts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <RequireRole role="admin"><Admin /></RequireRole>,
});

function Admin() {
  const { users, listings, saveListing, removeListing, setUserActive, reset, user } = useStore();
  const [tab, setTab] = useState<"listings" | "users">("listings");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [rejectingListingId, setRejectingListingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const shown = listings.filter((l) => filter === "all" || l.status === filter);
  const rejectingListing = listings.find((listing) => listing.id === rejectingListingId) ?? null;
  const stats = [
    { i: Users, t: "Registered users", v: users.filter((u) => u.role === "user").length },
    { i: Building2, t: "Property owners", v: users.filter((u) => u.role === "owner").length },
    { i: Home, t: "Listings", v: listings.length },
    { i: Clock, t: "Pending review", v: listings.filter((l) => l.status === "pending").length },
  ];

  const submitRejection = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!rejectingListing) return;
    try {
      saveListing(rejectListing(rejectingListing, rejectionReason));
      setRejectingListingId(null);
      setRejectionReason("");
      toast.success("Listing rejected with feedback for the owner");
    } catch {
      toast.error("Please enter a reason before rejecting this listing.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Admin dashboard</h1>
        <button className="btn btn-ghost text-sm" onClick={() => { reset(); toast("Prototype data reset"); }}><RotateCcw className="h-4 w-4" /> Reset demo data</button>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ i: I, t, v }) => (
          <div key={t} className="card p-5"><I className="h-5 w-5 text-primary" /><p className="mt-3 text-3xl font-extrabold">{v}</p><p className="text-sm text-muted-foreground">{t}</p></div>
        ))}
      </div>

      <div className="mt-8 flex gap-2">
        {(["listings", "users"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`btn ${tab === t ? "btn-primary" : "btn-outline"} capitalize`}>{t}</button>)}
      </div>

      {tab === "listings" ? (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            {(["pending", "approved", "rejected", "all"] as const).map((f) => <button key={f} onClick={() => setFilter(f)} className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${filter === f ? "border-primary bg-primary-soft text-primary" : "bg-card"}`}>{f}</button>)}
          </div>
          <div className="mt-4 space-y-3">
            {shown.length === 0 && <div className="card p-8 text-center text-muted-foreground">Nothing here.</div>}
            {shown.map((l) => {
              const owner = users.find((u) => u.id === l.ownerId);
              return (
                <div key={l.id} className="card flex flex-col gap-4 p-4 md:flex-row md:items-center">
                  <img src={l.images[0]} alt="" loading="lazy" className="h-20 w-full rounded-xl object-cover md:w-32" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2"><p className="font-bold">{l.name}</p><StatusPill s={l.status} /></div>
                    <p className="text-sm text-muted-foreground">{l.address} · by {owner?.name ?? "Unknown"}</p>
                    <p className="text-sm">{peso(l.price)}/mo · {l.roomType}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {l.status === "approved" && <Link to="/listings/$id" params={{ id: l.id }} className="btn btn-ghost">View</Link>}
                    {l.status !== "approved" && <button className="btn btn-primary" onClick={() => { saveListing(approveListing(l)); toast.success("Listing approved"); }}><Check className="h-4 w-4" /> Approve</button>}
                    {l.status !== "rejected" && <button className="btn btn-outline" onClick={() => { setRejectingListingId(l.id); setRejectionReason(""); }}><X className="h-4 w-4" /> Reject</button>}
                    <button className="btn btn-ghost text-destructive" aria-label="Remove" onClick={() => { if (confirm("Remove this listing permanently?")) { removeListing(l.id); toast("Listing removed"); } }}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-muted-foreground"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3"></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t">
                  <td className="p-3 font-semibold">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3 capitalize">{u.role}</td>
                  <td className="p-3">{u.active ? <span className="text-success">Active</span> : <span className="text-destructive">Deactivated</span>}</td>
                  <td className="p-3 text-right">
                    {u.id !== user!.id && <button className="btn btn-outline" onClick={() => { setUserActive(u.id, !u.active); toast(u.active ? "Account deactivated" : "Account reactivated"); }}>{u.active ? "Deactivate" : "Reactivate"}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectingListing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-listing-title"
            aria-describedby="reject-listing-description"
            className="card w-full max-w-lg p-6 shadow-xl"
            onSubmit={submitRejection}
          >
            <h2 id="reject-listing-title" className="text-xl font-bold">Reject {rejectingListing.name}?</h2>
            <p id="reject-listing-description" className="mt-2 text-sm text-muted-foreground">
              Add a clear reason so the owner knows what to fix before resubmitting.
            </p>
            <label htmlFor="rejection-reason" className="mt-5 block text-sm font-semibold">Reason for rejection</label>
            <textarea
              id="rejection-reason"
              required
              autoFocus
              className="field mt-1 min-h-32 w-full"
              placeholder="Explain what needs to be corrected"
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
            />
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="btn btn-outline" onClick={() => { setRejectingListingId(null); setRejectionReason(""); }}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={!rejectionReason.trim()}>Reject listing</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
