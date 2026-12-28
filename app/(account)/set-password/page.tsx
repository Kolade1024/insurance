import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PASSWORD_MIN } from "@/lib/passwords";
import { ActionForm } from "../../action-form";
import { TextField } from "../../fields";
import { choosePassword } from "../actions";

export const metadata: Metadata = { title: "Choose a password", referrer: "no-referrer" };

export default function Page({ searchParams }: PageProps<"/set-password">) {
  return (
    <div className="admin-card admin-login">
      <h1>Choose a password</h1>
      <Suspense>
        <Choose searchParams={searchParams} />
      </Suspense>
      <p>
        <Link href="/login">Go to sign in</Link>
      </p>
    </div>
  );
}

async function Choose({ searchParams }: Pick<PageProps<"/set-password">, "searchParams">) {
  const token = String((await searchParams).token ?? "");
  return (
    <ActionForm action={choosePassword.bind(null, token)} submit="Save password" busy="Saving" className="admin-form" closeWhenDone>
      <TextField name="password" label="New password" type="password" autoComplete="new-password" minLength={PASSWORD_MIN} maxLength={200} hint={`At least ${PASSWORD_MIN} characters.`} />
      <TextField name="again" label="Type it again" type="password" autoComplete="new-password" maxLength={200} />
    </ActionForm>
  );
}
