import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { kindLabels, statuses, statusLabels } from "@/lib/forms";
import { assignable, eventsOf, find } from "@/lib/submissions";
import { assigneesFor } from "@/lib/users";
import { ActionForm } from "../../action-form";
import { addRequestNote, assignRequest, resendEmails, updateSubmission } from "../actions";
import { AdminBar, Badge, Details, History, when } from "../parts";

export default function Page({ params }: PageProps<"/admin/[id]">) {
  return (
    <Suspense fallback={<p className="admin-wait">Loading request</p>}>
      <Request params={params} />
    </Suspense>
  );
}

async function Request({ params }: Pick<PageProps<"/admin/[id]">, "params">) {
  const user = await requireUser("requests");
  const { id } = await params;
  const r = /^\d{1,9}$/.test(id) ? await find(Number(id)) : null;
  if (!r) notFound();
  const canAssign = assignable.includes(r.kind);
  const [events, people] = await Promise.all([eventsOf(r.id), canAssign ? assigneesFor(r.country, r.region) : []]);
  const agents = people.filter((p) => p.role === "agent");
  const office = people.filter((p) => p.role !== "agent");

  return (
    <>
      <AdminBar user={user} current="/admin" />
      <main className="admin-main">
        <Link href="/admin">All requests</Link>
        <h1>
          {r.reference} <Badge status={r.status} />
        </h1>
        <div className="admin-detail">
          <div>
            <div className="admin-card">
              <h2>{kindLabels[r.kind]}</h2>
              <Details request={r} cvHref={`/admin/cv/${r.id}`} />
            </div>
            <div className="admin-card">
              <h2>Activity</h2>
              <ActionForm action={addRequestNote.bind(null, r.id)} submit="Add note" busy="Adding" look="outline" className="admin-form" clear>
                <div className="field">
                  <label htmlFor="activity">Add a note</label>
                  <textarea id="activity" name="activity" rows={2} maxLength={3000} aria-describedby="activity-note" />
                  {canAssign && (
                    <p className="note" id="activity-note">
                      The assigned agent can read this.
                    </p>
                  )}
                </div>
              </ActionForm>
              <History events={events} />
            </div>
          </div>
          <div>
            {canAssign && (
              <div className="admin-card">
                <h2>Assigned to</h2>
                <p>{r.assignee ? `${r.assignee}, since ${when(r.assigned_at!)}` : "Nobody yet"}</p>
                <ActionForm action={assignRequest.bind(null, r.id)} submit="Assign" busy="Assigning" className="admin-form">
                  <div className="field">
                    <label htmlFor="assignee">Person</label>
                    <select id="assignee" name="assignee" key={r.assigned_to} defaultValue={people.some((p) => p.id === r.assigned_to) ? r.assigned_to! : ""} aria-describedby="assignee-note">
                      <option value="">Nobody</option>
                      {agents.length > 0 && (
                        <optgroup label={`Agents licensed in ${r.region}`}>
                          {agents.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <optgroup label="Office">
                        {office.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <p className="note" id="assignee-note">
                      {agents.length ? "Only agents with a checked licence here are listed." : `No approved agent has a checked licence in ${r.region}.`}
                    </p>
                  </div>
                </ActionForm>
              </div>
            )}
            <div className="admin-card">
              <h2>Status</h2>
              <ActionForm action={updateSubmission.bind(null, r.id)} submit="Save" busy="Saving" className="admin-form">
                <div className="field">
                  <label htmlFor="status">Status</label>
                  <select id="status" name="status" key={r.status} defaultValue={r.status}>
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {statusLabels[s]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="note">Private staff note</label>
                  <textarea id="note" name="note" key={r.staff_note} rows={3} maxLength={5000} defaultValue={r.staff_note ?? ""} aria-describedby="note-note" />
                  <p className="note" id="note-note">
                    Agents can&apos;t see this.
                  </p>
                </div>
              </ActionForm>
            </div>
            <div className="admin-card">
              <h2>Emails</h2>
              <p>Confirmation to sender: {r.confirmed_at ? `sent ${when(r.confirmed_at)}` : "not sent"}</p>
              <p>Alert to staff: {r.notified_at ? `sent ${when(r.notified_at)}` : "not sent"}</p>
              {!(r.confirmed_at && r.notified_at) && <ActionForm action={resendEmails.bind(null, r.id)} submit="Send missing emails" busy="Sending" look="outline" />}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
