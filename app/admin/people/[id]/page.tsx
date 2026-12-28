import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { roleHelp, roleLabels } from "@/lib/roles";
import { findUser, licencesOf } from "@/lib/users";
import { ActionForm } from "../../../action-form";
import { changeRole, resendInvite, setLicenceChecked } from "../../actions";
import { AdminBar, UserBadge, when } from "../../parts";
import { Decisions } from "./decisions";

export default function Page({ params }: PageProps<"/admin/people/[id]">) {
  return (
    <Suspense fallback={<p className="admin-wait">Loading person</p>}>
      <Person params={params} />
    </Suspense>
  );
}

async function Person({ params }: Pick<PageProps<"/admin/people/[id]">, "params">) {
  const user = await requireUser("people");
  const { id } = await params;
  const p = /^\d{1,9}$/.test(id) ? await findUser(Number(id)) : null;
  if (!p) notFound();
  const agent = p.role === "agent";
  const licences = agent ? await licencesOf(p.id) : [];
  const self = p.id === user.id;
  const closable = !self && (p.status === "active" || p.status === "invited");

  return (
    <>
      <AdminBar user={user} current="/admin/people" />
      <main className="admin-main">
        <Link href="/admin/people">All people</Link>
        <h1>
          {p.name} <UserBadge status={p.status} />
        </h1>
        <div className="admin-detail">
          <div>
            <div className="admin-card">
              <h2>{roleLabels[p.role]}</h2>
              <dl>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${p.email}`}>{p.email}</a>
                  <small>{p.verified_at ? `Confirmed ${when(p.verified_at)}` : "Not confirmed"}</small>
                </dd>
                <dt>Phone</dt>
                <dd>{p.phone || "Not given"}</dd>
                <dt>Joined</dt>
                <dd>{when(p.created_at)}</dd>
                <dt>Last signed in</dt>
                <dd>{p.last_login_at ? when(p.last_login_at) : "Never"}</dd>
              </dl>
            </div>
            {agent && (
              <div className="admin-card">
                <h2>Licences</h2>
                <p>
                  Look each one up on the regulator&apos;s register: <a href="https://www.ccir-ccrra.org/">Canada</a> or{" "}
                  <a href="https://content.naic.org/state-insurance-departments">United States</a>. Check the name, the number and that it&apos;s active for life or health insurance.
                </p>
                {licences.map((l) => (
                  <div className="licence-row" key={`${l.id}-${l.number}`}>
                    <p>
                      <b>
                        {l.region}, {l.country === "CA" ? "Canada" : "United States"}
                      </b>
                      <br />
                      {l.number}
                      <small>{l.checked_at ? `Checked ${when(l.checked_at)}` : "Not checked"}</small>
                    </p>
                    <ActionForm
                      action={setLicenceChecked.bind(null, p.id, l.id, l.number, !l.checked_at)}
                      submit={l.checked_at ? "Remove check" : "I've checked this"}
                      busy="Saving"
                      look="outline"
                    />
                  </div>
                ))}
                {licences.length === 0 && <p>No licences added.</p>}
              </div>
            )}
          </div>
          <div>
            <div className="admin-card">
              <h2>Account</h2>
              {self && <p>This is you. Another admin can change your access.</p>}
              {p.status === "unverified" && <p>Waiting for them to confirm their email address.</p>}
              {p.status === "pending" && <p>Approve only after you&apos;ve checked a licence.</p>}
              {p.status === "suspended" && <p>They can&apos;t sign in.</p>}
              {closable && <p>Suspending signs them out and frees their open requests.</p>}
              {p.status === "invited" && <ActionForm action={resendInvite.bind(null, p.id)} submit="Send the invitation again" busy="Sending" look="outline" />}
              <Decisions
                id={p.id}
                choices={[
                  ...(p.status === "pending" ? [{ choice: "approve", label: "Approve", main: true }, { choice: "reject", label: "Don't approve" }] : []),
                  ...(p.status === "rejected" ? [{ choice: "approve", label: "Approve after all" }] : []),
                  ...(closable ? [{ choice: "suspend", label: "Suspend" }] : []),
                  ...(p.status === "suspended" ? [{ choice: "restore", label: "Restore", main: true }] : []),
                ]}
              />
            </div>
            {!agent && !self && (
              <div className="admin-card">
                <h2>Can do</h2>
                <ActionForm action={changeRole.bind(null, p.id)} submit="Save" busy="Saving" className="admin-form">
                  <div className="field">
                    <label htmlFor="role">Role</label>
                    <select id="role" name="role" key={p.role} defaultValue={p.role}>
                      {Object.entries(roleHelp).map(([role, help]) => (
                        <option key={role} value={role}>
                          {roleLabels[role as keyof typeof roleHelp]}: {help}
                        </option>
                      ))}
                    </select>
                  </div>
                </ActionForm>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
