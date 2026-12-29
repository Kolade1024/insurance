import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { savedContent } from "@/lib/content";
import { mergeContent, sections, type Value } from "@/lib/content-fields";
import { can } from "@/lib/roles";
import { AdminBar } from "../parts";

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-wait">Loading website text</p>}>
      <Sections />
    </Suspense>
  );
}

/** Details the website leaves out until someone fills them in. */
function missing(saved: Record<string, Value>) {
  const c = mergeContent(saved);
  const gaps: Record<string, number> = {
    contact: Object.values(c.contact).filter((v) => !v).length,
    company: Object.values(c.company).filter((v) => !v).length,
    careers: [c.careers.offer, c.careers.requirements, c.careers.roles.length].filter((v) => !v).length,
  };
  for (const p of c.products) if (p.offered === "unconfirmed") gaps[`product-${p.slug}`] = 1;
  return gaps;
}

async function Sections() {
  const user = await requireUser("content");
  const gaps = missing(await savedContent());
  return (
    <>
      <AdminBar user={user} current="/admin/content" />
      <main className="admin-main">
        <h1>Website text</h1>
        {["Business", "Products", "Page text", "Legal pages"].filter((g) => g !== "Legal pages" || can(user.role, "legal")).map((group) => (
          <section key={group} className="admin-card">
            <h2>{group}</h2>
            <ul className="section-list">
              {sections
                .filter((s) => s.group === group && (!s.permission || can(user.role, s.permission)))
                .map((s) => (
                  <li key={s.id}>
                    <Link href={`/admin/content/${s.id}`}>{s.label}</Link>
                    {gaps[s.id] > 0 && (
                      <span className="badge" data-status="new">
                        {s.group === "Products" ? "Country not set" : `${gaps[s.id]} empty`}
                      </span>
                    )}
                  </li>
                ))}
            </ul>
          </section>
        ))}
        <p>Anything empty is left off the website until you fill it in.</p>
      </main>
    </>
  );
}
