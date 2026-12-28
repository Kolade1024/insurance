import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { PASSWORD_MIN } from "@/lib/passwords";
import { homeOf, roleLabels } from "@/lib/roles";
import { ActionForm } from "../../action-form";
import { TextField } from "../../fields";
import { changePassword, saveAccount } from "../actions";

export const metadata: Metadata = { title: "Your account" };

export default function Page() {
  return (
    <Suspense fallback={<p>Loading your account</p>}>
      <Account />
    </Suspense>
  );
}

async function Account() {
  const user = await requireUser();
  return (
    <>
      <div className="admin-card admin-login">
        <h1>Your account</h1>
        <p>
          {user.email}
          <small>{roleLabels[user.role]}</small>
        </p>
        <ActionForm action={saveAccount} submit="Save" busy="Saving" className="admin-form">
          <TextField name="name" label="Full name" autoComplete="name" defaultValue={user.name} />
          <TextField name="phone" label="Phone" type="tel" autoComplete="tel" maxLength={40} defaultValue={user.phone} optional />
        </ActionForm>
      </div>
      <div className="admin-card admin-login">
        <h2>Change password</h2>
        <ActionForm action={changePassword} submit="Change password" busy="Saving" className="admin-form" clear>
          <TextField name="current" label="Current password" type="password" autoComplete="current-password" maxLength={200} />
          <TextField name="password" label="New password" type="password" autoComplete="new-password" minLength={PASSWORD_MIN} maxLength={200} hint={`At least ${PASSWORD_MIN} characters.`} />
          <TextField name="again" label="Type it again" type="password" autoComplete="new-password" maxLength={200} />
        </ActionForm>
      </div>
      <p>
        <Link href={homeOf(user.role)}>Back to your work</Link>
      </p>
    </>
  );
}
