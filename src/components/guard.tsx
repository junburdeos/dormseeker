import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import type { Role } from "@/lib/data";

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useStore();
  if (!user || user.role !== role)
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-lg font-bold">{user ? "This area is for a different account type." : "Please log in to continue."}</p>
        <p className="mt-1 text-sm text-muted-foreground">Try the demo {role} account (password demo123).</p>
        <Link to="/auth" search={{ mode: "login" }} className="btn btn-primary mt-5">Go to login</Link>
      </div>
    );
  return <>{children}</>;
}
