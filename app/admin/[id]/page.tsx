import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { answerText, forms, kindLabels } from "@/lib/forms";
import { find } from "@/lib/submissions";
import { ResendForm, UpdateForm } from "../forms";
import { AdminBar, Badge, when } from "../parts";

export default function Page({ params }: PageProps<"/admin/[id]">) {
  return (
    <Suspense fallback={<p className="admin-wait">Loading request</p>}>
      <Request params={params} />
    </Suspense>
  );
}

async function Request({ params }: Pick<PageProps<"/admin/[id]">, "params">) {
  await requireAdmin();
  const { id } = await params;
  const r = /^\d{1,9}$/.test(id) ? await find(Number(id)) : null;
  if (!r) notFound();
  const emailed = r.confirmed_at && r.notified_at;

  return (
    <>
      <AdminBar />
      <main className="admin-main">
        <Link href="/admin">All requests</Link>
        <h1>
          {r.reference} <Badge status={r.status} />
        </h1>
        <div className="admin-detail">
          <div className="admin-card">
            <h2>{kindLabels[r.kind]}</h2>
            <dl>
              <dt>Name</dt>
              <dd>{r.name}</dd>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${r.email}`}>{r.email}</a>
              </dd>
              <dt>Phone</dt>
              <dd>{r.phone ? <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>{r.phone}</a> : "Not given"}</dd>
              <dt>Where</dt>
              <dd>
                {r.region}, {r.country === "CA" ? "Canada" : "United States"}
              </dd>
              {forms[r.kind].about
                .filter((f) => f.type !== "file")
                .map((f) => (
                  <div key={f.name}>
                    <dt>{f.label}</dt>
                    <dd>{answerText(r.kind, f.name, r.answers[f.name]) || "Not given"}</dd>
                  </div>
                ))}
              {r.cv_file && (
                <>
                  <dt>CV</dt>
                  <dd>
                    <a href={`/admin/cv/${r.id}`} download>
                      {r.cv_name}
                    </a>
                    <small>Sent by a stranger. Scan it for viruses before opening.</small>
                  </dd>
                </>
              )}
              <dt>Received</dt>
              <dd>
                {when(r.created_at)}
                {r.is_test ? " (test)" : ""}
              </dd>
            </dl>
          </div>
          <div>
            <UpdateForm id={r.id} status={r.status} note={r.staff_note ?? ""} />
            <div className="admin-card">
              <h2>Emails</h2>
              <p>Confirmation to sender: {r.confirmed_at ? `sent ${when(r.confirmed_at)}` : "not sent"}</p>
              <p>Alert to staff: {r.notified_at ? `sent ${when(r.notified_at)}` : "not sent"}</p>
              {!emailed && <ResendForm id={r.id} />}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
