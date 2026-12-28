import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { kindLabels, statusLabels } from "@/lib/forms";
import { forAgent } from "@/lib/submissions";
import { AdminBar, Badge, when } from "../admin/parts";

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-wait">Loading your requests</p>}>
      <Mine />
    </Suspense>
  );
}

async function Mine() {
  const user = await requireUser("portal");
  const rows = await forAgent(user.id);
  return (
    <>
      <AdminBar user={user} current="/portal" />
      <main className="admin-main">
        <h1>My requests</h1>
        {rows.length === 0 ? (
          <p className="admin-card">Nothing is assigned to you yet. We&apos;ll email you when someone needs help where you&apos;re licensed.</p>
        ) : (
          (["new", "in-progress", "done"] as const).map((status) => {
            const some = rows.filter((r) => r.status === status);
            if (!some.length) return null;
            return (
              <section key={status} className="portal-group">
                <h2>
                  {statusLabels[status]} ({some.length})
                </h2>
                <ul className="portal-cards">
                  {some.map((r) => (
                    <li key={r.id}>
                      <Link href={`/portal/${r.id}`} className="admin-card">
                        <b>{r.name}</b>
                        <Badge status={r.status} />
                        <span>
                          {kindLabels[r.kind]} from {r.region}
                          <small>
                            {r.reference}, assigned {when(r.assigned_at!)}
                          </small>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })
        )}
      </main>
    </>
  );
}
