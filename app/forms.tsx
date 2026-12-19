"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { submitForm, type FormResult } from "./actions";
import { agents } from "./agents";
import { BundleTotal } from "./bundle-builder";
import { incidents } from "./claims-content";
import { brand, policies, telHref } from "./content";
import { Icon } from "./icons";

function useForm(kind: "quote" | "claim") {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<FormResult | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    try {
      setResult(await submitForm(kind, data));
    } catch {
      setResult({ status: "failed" });
    }
    setPending(false);
  }

  useEffect(() => {
    if (result?.status === "invalid") {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    } else if (result && result.status !== "failed") {
      doneRef.current?.focus();
    }
  }, [result]);

  return {
    pending,
    errors: result?.status === "invalid" ? result.errors : {},
    failed: result?.status === "failed",
    done: result?.status === "sent" || result?.status === "preview" ? result.status : null,
    reset: () => setResult(null),
    doneRef,
    form: { ref: formRef, onSubmit, noValidate: true },
  };
}

function Field({
  name,
  label,
  error,
  hint,
  area,
  ...input
}: {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  area?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const note = error ?? hint;
  const shared = {
    id: name,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": note ? `${name}-note` : undefined,
  };
  return (
    <div className="field" data-wide={area}>
      <label htmlFor={name}>{label}</label>
      {area ? <textarea rows={4} maxLength={2000} {...shared} /> : <input {...shared} {...input} />}
      {note && (
        <p id={`${name}-note`} data-error={Boolean(error)}>
          {note}
        </p>
      )}
    </div>
  );
}

function ContactFields({ errors }: { errors: Record<string, string> }) {
  return (
    <>
      <Field name="name" label="Full name" autoComplete="name" error={errors.name} />
      <Field name="zip" label="ZIP code" inputMode="numeric" maxLength={5} autoComplete="postal-code" error={errors.zip} />
      <Field name="phone" label="Phone" type="tel" autoComplete="tel" error={errors.phone} />
      <Field name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
      <input className="trap" name="company_site" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    </>
  );
}

function Failed() {
  return (
    <p className="form-failed" role="alert">
      That didn&apos;t go through. Your answers are still here, so try again, or call{" "}
      <a href={telHref(brand.phone)}>{brand.phone}</a>.
    </p>
  );
}

function Done({
  status,
  title,
  children,
  again,
  onAgain,
  focusRef,
}: {
  status: "sent" | "preview";
  title: string;
  children: ReactNode;
  again: string;
  onAgain: () => void;
  focusRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="form-done" ref={focusRef} tabIndex={-1}>
      <Icon name="shield" />
      <h2>{status === "preview" ? "This form isn't connected yet" : title}</h2>
      {status === "preview" ? (
        <p>
          Your answers passed every check, but nothing was sent. Once <code>FORM_WEBHOOK_URL</code> is
          set, requests will be delivered and this screen will say &ldquo;{title}&rdquo;.
        </p>
      ) : (
        <p>{children}</p>
      )}
      <button type="button" className="btn btn-ink" onClick={onAgain}>
        {again}
      </button>
    </div>
  );
}

/** Reads ?policies=home,auto and ?agent=austin so links can arrive with answers filled in. */
export function QuoteForm() {
  const params = useSearchParams();
  const [chosen, setChosen] = useState<string[]>(() => {
    const asked = params.get("policies")?.split(",") ?? [];
    return policies.filter((p) => asked.includes(p.slug)).map((p) => p.slug);
  });
  const agent = agents.find((a) => a.id === params.get("agent"));
  const { pending, errors, failed, done, reset, doneRef, form } = useForm("quote");

  if (done)
    return (
      <Done status={done} title="Request sent" again="Start another quote" onAgain={reset} focusRef={doneRef}>
        {agent ? agent.name : "A licensed agent"} will compare carriers and get back to you within one
        working day.
      </Done>
    );

  return (
    <form className="quote-form" {...form}>
      <div>
        <fieldset aria-describedby={errors.policies && "policies-note"}>
          <legend>What should we cover?</legend>
          <div className="tiles">
            {policies.map((p, i) => (
              <label key={p.slug} className="tile">
                <input
                  type="checkbox"
                  name="policies"
                  value={p.slug}
                  checked={chosen.includes(p.slug)}
                  aria-invalid={i === 0 && errors.policies ? true : undefined}
                  onChange={(e) =>
                    setChosen((now) =>
                      e.target.checked ? [...now, p.slug] : now.filter((slug) => slug !== p.slug),
                    )
                  }
                />
                <span>
                  <Icon name={p.icon} />
                  {p.label}
                </span>
              </label>
            ))}
          </div>
          {errors.policies && (
            <p className="field-error" id="policies-note">
              {errors.policies}
            </p>
          )}
        </fieldset>

        <fieldset>
          <legend>Where do we send it?</legend>
          <div className="fields">
            <ContactFields errors={errors} />
            <Field name="notes" label="Anything we should know? (optional)" area />
          </div>
        </fieldset>

        <fieldset className="choice">
          <legend>How should we reach you?</legend>
          <label>
            <input type="radio" name="contactBy" value="phone" defaultChecked /> <span>Call me</span>
          </label>
          <label>
            <input type="radio" name="contactBy" value="email" /> <span>Email me</span>
          </label>
        </fieldset>
        {agent && <input type="hidden" name="agent" value={agent.id} />}
      </div>

      <aside>
        <BundleTotal chosen={policies.filter((p) => chosen.includes(p.slug))}>
          <button className="btn btn-amber" aria-disabled={pending}>
            {pending ? "Sending…" : "Request my quote"}
          </button>
          <p className="total-note">
            {agent ? `Goes to ${agent.name} in ${agent.city}. ` : ""}We use your details to prepare this
            quote and nothing else.
          </p>
          {failed && <Failed />}
        </BundleTotal>
      </aside>
    </form>
  );
}

export function ClaimForm({ incident, onIncident }: { incident: string; onIncident: (id: string) => void }) {
  const { pending, errors, failed, done, reset, doneRef, form } = useForm("claim");
  if (done)
    return (
      <Done status={done} title="Claim report sent" again="Report something else" onAgain={reset} focusRef={doneRef}>
        An agent will call you to go through it and open the claim with your carrier.
      </Done>
    );
  return (
    <form className="claim-form" {...form}>
      <div className="fields">
        <div className="field">
          <label htmlFor="incident">What happened?</label>
          <select id="incident" name="incident" value={incident} onChange={(e) => onIncident(e.target.value)}>
            {incidents.map((i) => (
              <option key={i.id} value={i.id}>
                {i.label}
              </option>
            ))}
          </select>
        </div>
        <Field name="date" label="When did it happen?" type="date" error={errors.date} />
        <ContactFields errors={errors} />
        <Field
          name="notes"
          label="Tell us about it"
          hint="Leave out Social Security, bank and card numbers."
          error={errors.notes}
          area
        />
      </div>
      {failed && <Failed />}
      <button className="btn btn-ink" aria-disabled={pending}>
        {pending ? "Sending…" : "Send claim report"}
      </button>
    </form>
  );
}
