import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { ActionForm } from "../../../action-form";
import { PlaceField, TextField } from "../../../fields";
import { addAgent } from "../../actions";
import { AdminBar, Registers } from "../../parts";

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-wait">Loading form</p>}>
      <AddAgent />
    </Suspense>
  );
}

async function AddAgent() {
  const user = await requireUser("people");
  return (
    <>
      <AdminBar user={user} current="/admin/people" />
      <main className="admin-main admin-narrow">
        <Link href="/admin/people">All people</Link>
        <h1>Add an agent</h1>
        <p>They choose their own password from a link. After that, open them in People to add more licences or their public profile.</p>
        <div className="admin-card">
          <ActionForm action={addAgent} submit="Add agent" busy="Adding" className="admin-form" clear>
            <TextField name="name" label="Full name" />
            <TextField name="email" label="Email" type="email" />
            <TextField name="phone" label="Phone" type="tel" maxLength={40} optional />
            <PlaceField label="Licensed in" />
            <TextField name="number" label="Licence number" maxLength={60} />
            <div className="consent">
              <label>
                <input type="checkbox" name="checked" value="yes" aria-describedby="checked-note" />
                <span>I&apos;ve checked this licence on the regulator&apos;s register</span>
              </label>
              <p className="note" id="checked-note">
                <Registers /> You can leave this empty and check it later. They can&apos;t be given requests until you do.
              </p>
            </div>
          </ActionForm>
        </div>
      </main>
    </>
  );
}
