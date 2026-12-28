import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { roleHelp, roleLabels } from "@/lib/roles";
import { listPeople } from "@/lib/users";
import { ActionForm } from "../../action-form";
import { TextField } from "../../fields";
import { invite } from "../actions";
import { AdminBar, UserBadge, when } from "../parts";

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-wait">Loading people</p>}>
      <People />
    </Suspense>
  );
}

async function People() {
  const user = await requireUser("people");
  const [agents, team] = await Promise.all([listPeople("agents"), listPeople("team")]);
  return (
    <>
      <AdminBar user={user} current="/admin/people" />
      <main className="admin-main">
        <h1>People</h1>
        <h2>Agents</h2>
        {agents.length === 0 ? (
          <p className="admin-card">No agents have signed up yet. They create their own account at /register.</p>
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Agents">
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Status</th>
                  <th scope="col">Open requests</th>
                  <th scope="col">Licences to check</th>
                  <th scope="col">Last signed in</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((p) => (
                  <tr key={p.id}>
                    <th scope="row">
                      <Link href={`/admin/people/${p.id}`}>{p.name}</Link>
                      <small>{p.email}</small>
                    </th>
                    <td>
                      <UserBadge status={p.status} />
                    </td>
                    <td>{p.open}</td>
                    <td>{p.unchecked}</td>
                    <td>{p.last_login_at ? when(p.last_login_at) : "Never"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <h2>Your team</h2>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Your team">
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Last signed in</th>
              </tr>
            </thead>
            <tbody>
              {team.map((p) => (
                <tr key={p.id}>
                  <th scope="row">
                    <Link href={`/admin/people/${p.id}`}>{p.name}</Link>
                    <small>{p.email}</small>
                  </th>
                  <td>{roleLabels[p.role]}</td>
                  <td>
                    <UserBadge status={p.status} />
                  </td>
                  <td>{p.last_login_at ? when(p.last_login_at) : "Never"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="admin-card">
          <h2>Invite someone to your team</h2>
          <p>Staff handle requests and CVs. Editors change website text. Admins can do both, and manage people and licences.</p>
          <ActionForm action={invite} submit="Send invitation" busy="Sending" className="admin-form admin-form-wide" clear>
            <TextField name="name" label="Full name" />
            <TextField name="email" label="Email" type="email" />
            <div className="field">
              <label htmlFor="role">Role</label>
              <select id="role" name="role" required defaultValue="staff">
                {Object.keys(roleHelp).map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role as keyof typeof roleHelp]}
                  </option>
                ))}
              </select>
            </div>
          </ActionForm>
        </div>
      </main>
    </>
  );
}
