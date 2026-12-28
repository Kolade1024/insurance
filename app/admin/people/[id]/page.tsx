import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { profileOf } from "@/lib/agents";
import { requireUser } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { roleLabels, roleOptions } from "@/lib/roles";
import { findUser, licencesOf } from "@/lib/users";
import { ActionForm } from "../../../action-form";
import { AgentCard } from "../../../agent-card";
import { PlaceField, TextField } from "../../../fields";
import { ProfileForm } from "../../../profile-form";
import { addLicenceFor, approveAgentProfile, changeRole, removeAgentProfile, resendInvite, returnAgentProfile, saveAgentProfile, setLicenceChecked } from "../../actions";
import { Select } from "../../../pickers";
import { AdminBar, Registers, UserBadge, when } from "../../parts";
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
                  <Registers /> Check the name, the number and that it&apos;s active for life or health insurance.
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
                <details>
                  <summary>Add or change a licence</summary>
                  <ActionForm action={addLicenceFor.bind(null, p.id)} submit="Add licence" busy="Adding" className="admin-form" clear>
                    <PlaceField label="Province or state" />
                    <TextField name="number" label="Licence number" maxLength={60} />
                  </ActionForm>
                </details>
              </div>
            )}
            {agent && <PublicProfile id={p.id} name={p.name} active={p.status === "active"} places={licences.filter((l) => l.checked_at)} />}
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
                    <Select id="role" name="role" key={p.role} defaultValue={p.role} options={roleOptions} />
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

async function PublicProfile({ id, name, active, places }: { id: number; name: string; active: boolean; places: { region: string }[] }) {
  const [{ draft, version, sentAt, returned, live, liveAt }, { products }] = await Promise.all([profileOf(id), getContent()]);
  const start = draft ?? live ?? { name, bio: "", languages: [], helps: [], photo: null };
  return (
    <div className="admin-card">
      <h2>Public profile</h2>
      {!draft && !live && <p>None yet. They can write one in their agent area, or you can add it here.</p>}
      {draft && (
        <>
          <p>{returned ? `Sent back: ${returned}` : `Waiting for you since ${when(sentAt!)}`}</p>
          <AgentCard agent={draft} products={products} places={places} />
          {!returned && (
            <>
              <ActionForm action={approveAgentProfile.bind(null, id, version)} submit="Approve profile" busy="Approving" />
              <ActionForm action={returnAgentProfile.bind(null, id, version)} submit="Send back" busy="Sending" look="outline" className="admin-form">
                <TextField name="why" label="What should they change?" maxLength={500} />
              </ActionForm>
            </>
          )}
        </>
      )}
      {live && (
        <>
          <p>
            {!active ? "Hidden because their account isn't active." : !places.length ? "Hidden until one of their licences is checked." : draft ? "Clients still see the earlier version below." : "On the website."}
            <small>Approved {when(liveAt!)}</small>
          </p>
          <AgentCard agent={live} products={products} places={places} />
          <ActionForm action={removeAgentProfile.bind(null, id)} submit="Take down" busy="Removing" look="outline" />
        </>
      )}
      <details>
        <summary>{draft || live ? "Edit it yourself" : "Add a profile"}</summary>
        <ProfileForm key={JSON.stringify(start)} action={saveAgentProfile.bind(null, id)} submit="Save and approve" agree="They've agreed to show this on the public website." start={start} products={products} />
      </details>
    </div>
  );
}
