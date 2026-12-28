import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "../../action-form";
import { TextField } from "../../fields";
import { signIn } from "../actions";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <div className="admin-card admin-login">
      <h1>Sign in</h1>
      <ActionForm action={signIn} submit="Sign in" busy="Signing in" className="admin-form">
        <TextField name="email" label="Email" type="email" autoComplete="username" />
        <TextField name="password" label="Password" type="password" autoComplete="current-password" maxLength={200} />
      </ActionForm>
      <p>
        <Link href="/forgot-password">Forgotten your password?</Link>
      </p>
      <p>
        Licensed agent? <Link href="/register">Create an account</Link>
      </p>
    </div>
  );
}
