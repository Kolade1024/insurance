import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { kindLabels, statusLabels } from "@/lib/forms";
import { eventsOf, findForAgent } from "@/lib/submissions";
import { ActionForm } from "../../action-form";
import { AdminBar, Badge, Details, History } from "../../admin/parts";
import { updateMine } from "../actions";

export default function Page({ params }: PageProps<"/portal/[id]">) {
  return (
    <Suspense fallback={<p className="admin-wait">Loading request</p>}>
      <Request params={params} />
    </Suspense>
  );
}

async function Request({ params }: Pick<PageProps<"/portal/[id]">, "params">) {
  const user = await requireUser("portal");
  const { id } = await params;
  const r = /^\d{1,9}$/.test(id) ? await findForAgent(Number(id), user.id) : null;
  if (!r) notFound();
  const events = await eventsOf(r.id);
  return (
    <>
      <AdminBar user={user} current="/portal" />
      <main className="admin-main">
        <Link href="/portal">My requests</Link>
        <h1>
          {r.name} <Badge status={r.status} />
        </h1>
        <div className="admin-detail">
          <div className="admin-card">
            <h2>
              {kindLabels[r.kind]}, {r.reference}
            </h2>
            <Details request={r} />
          </div>
          <div>
            <div className="admin-card">
              <h2>Update</h2>
              <ActionForm action={updateMine.bind(null, r.id)} submit="Save" busy="Saving" className="admin-form">
                <div className="field">
                  <label htmlFor="status">Status</label>
                  <select id="status" name="status" key={r.status} defaultValue={r.status}>
                    {(["new", "in-progress", "done"] as const).map((s) => (
                      <option key={s} value={s}>
                        {statusLabels[s]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="note">
                    Note <small> (optional)</small>
                  </label>
                  <textarea id="note" name="note" key={events[0]?.id} rows={3} maxLength={3000} aria-describedby="note-note" />
                  <p className="note" id="note-note">
                    Office staff can read this. Leave out medical and bank details.
                  </p>
                </div>
              </ActionForm>
            </div>
            <div className="admin-card">
              <h2>Activity</h2>
              <History events={events} />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
