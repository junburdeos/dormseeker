import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Role } from "@/lib/data";

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ mode: z.enum(["login", "register"]).optional(), redirect: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Login or Register — Dorm Seeker" },
      { name: "description", content: "Log in or create an account to save boarding houses or list your property." },
      { property: "og:title", content: "Login or Register — Dorm Seeker" },
      { property: "og:description", content: "Access your Dorm Seeker account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Auth,
});

const home = (r: Role) => (r === "admin" ? "/admin" : r === "owner" ? "/owner" : "/dashboard");

function Auth() {
  const { mode = "login", redirect } = Route.useSearch();
  const { login, register, users } = useStore();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", phone: "", role: "user" as Role });
  const [err, setErr] = useState<string | null>(null);
  const isLogin = mode === "login";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!isLogin && f.password.length < 6) return setErr("Password must be at least 6 characters.");
    const e2 = isLogin ? login(f.email, f.password) : register({ name: f.name, email: f.email, password: f.password, phone: f.phone, role: f.role });
    if (e2) return setErr(e2);
    const role = isLogin ? users.find((u) => u.email.toLowerCase() === f.email.toLowerCase().trim())!.role : f.role;
    toast.success(isLogin ? "Welcome back!" : "Account created!");
    nav({ to: redirect ?? home(role) });
  };

  const demo = (email: string) => setF({ ...f, email, password: "demo123" });

  return (
    <div className="mx-auto grid max-w-md px-4 py-12">
      <div className="card p-7">
        <h1 className="text-2xl font-extrabold">{isLogin ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{isLogin ? "Log in to view your saved places." : "Register to save favorites or list your property."}</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          {!isLogin && (
            <>
              <div className="grid grid-cols-2 gap-2 rounded-full bg-muted p-1">
                {(["user", "owner"] as Role[]).map((r) => (
                  <button type="button" key={r} onClick={() => setF({ ...f, role: r })} className={`rounded-full py-2 text-sm font-semibold ${f.role === r ? "bg-card text-primary shadow-card" : "text-muted-foreground"}`}>
                    {r === "user" ? "I'm looking" : "I'm an owner"}
                  </button>
                ))}
              </div>
              <input required className="field" placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
              <input required className="field" placeholder="Contact number" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            </>
          )}
          <input required type="email" className="field" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input required type="password" className="field" placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          {err && <p className="text-sm font-medium text-destructive">{err}</p>}
          <button className="btn btn-primary w-full">{isLogin ? "Log in" : "Create account"}</button>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          {isLogin ? "No account yet? " : "Already have an account? "}
          <Link to="/auth" search={{ mode: isLogin ? "register" : "login", redirect }} className="font-semibold text-primary">{isLogin ? "Register" : "Log in"}</Link>
        </p>
      </div>
      {isLogin && (
        <div className="card mt-4 p-5 text-sm">
          <p className="font-semibold">Demo accounts (password: demo123)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn btn-outline" onClick={() => demo("student@demo.ph")}>Student</button>
            <button className="btn btn-outline" onClick={() => demo("owner@demo.ph")}>Owner</button>
            <button className="btn btn-outline" onClick={() => demo("admin@demo.ph")}>Admin</button>
          </div>
        </div>
      )}
    </div>
  );
}
