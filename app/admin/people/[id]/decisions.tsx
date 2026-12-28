"use client";

import { startTransition, useActionState } from "react";
import type { State } from "../../../action-form";
import { decidePerson } from "../../actions";

/** One message for all the buttons, so it stays when the buttons change. */
export function Decisions({ id, choices }: { id: number; choices: { choice: string; label: string; main?: boolean }[] }) {
  const [state, run, pending] = useActionState((_: State, choice: string) => decidePerson(id, choice), null);
  return (
    <div>
      <div className="row-tools">
        {choices.map((c) => (
          <button key={c.choice} type="button" className={`btn btn-${c.main ? "ink" : "outline"}`} disabled={pending} onClick={() => startTransition(() => run(c.choice))}>
            {c.label}
          </button>
        ))}
      </div>
      <p role="status" className="admin-message" data-ok={state?.ok}>
        {pending ? "" : state?.message}
      </p>
    </div>
  );
}
