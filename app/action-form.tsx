"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { CopyLink } from "./copy-link";

export type State = { ok: boolean; message: string; /** Shown with a button to copy it. */ link?: string } | null;

/** A form that keeps what was typed when something is wrong, and shows the result under the button. */
export function ActionForm({
  action,
  submit,
  busy,
  look = "ink",
  className,
  clear,
  closeWhenDone,
  children,
}: {
  action: (state: State, form: FormData) => Promise<State>;
  submit: string;
  busy: string;
  look?: "ink" | "outline" | "gold";
  className?: string;
  /** Empty the boxes after a success. */
  clear?: boolean;
  /** Show only the message after a success. */
  closeWhenDone?: boolean;
  children?: ReactNode;
}) {
  const [state, run, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && clear) form.current?.reset();
  }, [state, clear]);

  const message = (
    <>
      <p role="status" className="admin-message" data-ok={state?.ok}>
        {pending ? "" : state?.message}
      </p>
      {state?.link && !pending && <CopyLink key={state.link} link={state.link} />}
    </>
  );
  if (state?.ok && closeWhenDone) return message;
  return (
    <form
      ref={form}
      method="post"
      className={className}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <button className={`btn btn-${look}`} disabled={pending}>
        {pending ? busy : submit}
      </button>
      {message}
    </form>
  );
}
