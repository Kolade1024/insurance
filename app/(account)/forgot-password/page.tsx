import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "../../action-form";
import { TextField } from "../../fields";
import { forgotPassword } from "../actions";

export const metadata: Metadata = { title: "Forgotten password" };

export default function Page() {
  return (
    <div className="admin-card admin-login">
      <h1>Forgotten your password?</h1>
      <p>Enter your email and we&apos;ll send you a link to choose a new one.</p>
      <ActionForm action={forgotPassword} submit="Send the link" busy="Sending" className="admin-form" closeWhenDone>
        <TextField name="email" label="Email" type="email" autoComplete="username" />
      </ActionForm>
      <p>
        <Link href="/login">Back to sign in</Link>
      </p>
    </div>
  );
}
