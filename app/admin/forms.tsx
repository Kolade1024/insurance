"use client";

import { useActionState } from "react";
import { statuses, statusLabels, type Status } from "@/lib/forms";
import { resendEmails, signIn, updateSubmission, type State } from "./actions";

const Message = ({ state }: { state: State }) => (
  <p role="status" className="admin-message" data-ok={state?.ok}>
    {state?.message}
  </p>
);

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="admin-card admin-login">
      <h1>Sign in</h1>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
      </div>
      <button className="btn btn-ink" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </button>
      <Message state={state} />
    </form>
  );
}

export function UpdateForm({ id, status, note }: { id: number; status: Status; note: string }) {
  const [state, action, pending] = useActionState(updateSubmission.bind(null, id), null);
  return (
    <form action={action} className="admin-card">
      <h2>Status</h2>
      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" key={status} defaultValue={status}>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {statusLabels[s]}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="note">Staff note</label>
        <textarea id="note" name="note" key={note} rows={4} maxLength={5000} defaultValue={note} />
      </div>
      <button className="btn btn-ink" disabled={pending}>
        {pending ? "Saving" : "Save"}
      </button>
      <Message state={state} />
    </form>
  );
}

export function ResendForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState(resendEmails.bind(null, id), null);
  return (
    <form action={action}>
      <button className="btn btn-outline" disabled={pending}>
        {pending ? "Sending" : "Send missing emails"}
      </button>
      <Message state={state} />
    </form>
  );
}
