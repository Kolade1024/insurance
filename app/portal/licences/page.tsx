import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { licencesOf } from "@/lib/users";
import { ActionForm } from "../../action-form";
import { AdminBar, when } from "../../admin/parts";
import { PlaceField, TextField } from "../../fields";
import { addLicence, dropLicence } from "../actions";

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-wait">Loading your licences</p>}>
      <Licences />
    </Suspense>
  );
}

async function Licences() {
  const user = await requireUser("portal");
  const licences = await licencesOf(user.id);
  return (
    <>
      <AdminBar user={user} current="/portal/licences" />
      <main className="admin-main admin-narrow">
        <h1>My licences</h1>
        <p>We only send you requests from places where we&apos;ve checked your licence.</p>
        <div className="admin-card">
          {licences.map((l) => (
            <div className="licence-row" key={l.id}>
              <p>
                <b>{l.region}</b>
                <br />
                {l.number}
                <small>{l.checked_at ? `Checked ${when(l.checked_at)}` : "Waiting to be checked"}</small>
              </p>
              <ActionForm action={dropLicence.bind(null, l.id)} submit="Remove" busy="Removing" look="outline" />
            </div>
          ))}
          {licences.length === 0 && <p>You haven&apos;t added a licence.</p>}
        </div>
        <div className="admin-card">
          <h2>Add or change a licence</h2>
          <ActionForm action={addLicence} submit="Add licence" busy="Adding" className="admin-form" clear>
            <PlaceField label="Province or state" />
            <TextField name="number" label="Licence number" maxLength={60} />
          </ActionForm>
        </div>
      </main>
    </>
  );
}
