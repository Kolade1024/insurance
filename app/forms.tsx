"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { countries, CV_MAX_BYTES, forms, regions, type Field, type Kind, type LiveOptions } from "@/lib/forms";
import { helpsIn, type PublicAgent } from "@/lib/profiles";
import { isLive } from "@/lib/site";
import { submitForm, type FormResult } from "./actions";
import { brand, telHref } from "./content";
import { Icon, type IconName } from "./icons";
import { Select } from "./pickers";
import { products } from "./products";
import { Steps } from "./steps";

type Errors = Record<string, string>;

const iconOf = (slug: string): IconName => products.find((p) => p.slug === slug)?.icon ?? "help";

function Note({ field, error, hint }: { field: string; error?: string; hint?: string }) {
  if (!error && !hint) return null;
  return (
    <p className="note" id={`${field}-note`} data-error={Boolean(error)}>
      {error ?? hint}
    </p>
  );
}

function Input({ field, error, preset }: { field: Field; error?: string; preset?: string }) {
  const { name, label, type, required, options, hint } = field;
  const described = error || hint ? `${name}-note` : undefined;
  const text = (
    <>
      {label}
      {!required && <small> (optional)</small>}
    </>
  );

  if (type === "checks" || type === "radio") {
    const tiles = name === "products";
    return (
      <fieldset className={tiles ? "tiles-field" : "choice"} aria-describedby={described}>
        <legend>{text}</legend>
        <div className={tiles ? "tiles" : "choices"}>
          {options!.map((o, i) => (
            <label key={o.value} className={tiles ? "tile" : undefined}>
              <input
                type={type === "checks" ? "checkbox" : "radio"}
                name={name}
                value={o.value}
                defaultChecked={o.value === preset}
                aria-invalid={error && i === 0 ? true : undefined}
              />
              <span>
                {tiles && <Icon name={iconOf(o.value)} />}
                {o.label}
              </span>
            </label>
          ))}
        </div>
        <Note field={name} error={error} hint={hint} />
      </fieldset>
    );
  }

  const shared = { id: name, name, required, "aria-invalid": error ? true : undefined, "aria-describedby": described };
  return (
    <div className="field" data-wide={type === "area" || type === "file"}>
      <label htmlFor={name}>{text}</label>
      {type === "area" ? (
        <textarea rows={5} maxLength={3000} {...shared} />
      ) : type === "select" ? (
        <Select {...shared} options={options!} />
      ) : type === "file" ? (
        <input type="file" accept=".pdf,.doc,.docx" {...shared} />
      ) : (
        <input type={type} maxLength={type === "email" ? 254 : 160} autoComplete={field.autoComplete} {...shared} />
      )}
      <Note field={name} error={error} hint={hint} />
    </div>
  );
}

function Where({ errors, onPlace }: { errors: Errors; onPlace?: (country: string, region: string) => void }) {
  const [country, setCountry] = useState("");
  const regionLabel = country === "US" ? "State" : country === "CA" ? "Province or territory" : "Province or state";
  return (
    <>
      <div className="field">
        <label htmlFor="country">Country</label>
        <Select
          id="country"
          name="country"
          required
          value={country}
          onChange={(c) => {
            setCountry(c);
            onPlace?.(c, "");
          }}
          options={countries}
          aria-invalid={errors.country ? true : undefined}
          aria-describedby={errors.country ? "country-note" : undefined}
        />
        <Note field="country" error={errors.country} />
      </div>
      <div className="field">
        <label htmlFor="region">{regionLabel}</label>
        <Select
          key={country}
          id="region"
          name="region"
          required
          disabled={!country}
          onChange={(r) => onPlace?.(country, r)}
          empty={country ? undefined : "Choose a country first"}
          options={(regions[country] ?? []).map((r) => ({ value: r, label: r }))}
          aria-invalid={errors.region ? true : undefined}
          aria-describedby={errors.region ? "region-note" : undefined}
        />
        <Note field="region" error={errors.region} />
      </div>
    </>
  );
}

type Choice = { agents: PublicAgent[]; agent: string; setAgent: (id: string) => void };

/** Before a place is chosen everyone is listed. After that, only agents licensed there. */
function PreferredAgent({ agents, agent, setAgent, country, region, error }: Choice & { country: string; region: string; error?: string }) {
  const listed = region ? helpsIn(agents, country, region) : agents;
  const chosen = agents.find((a) => String(a.id) === agent);
  const away = chosen && !listed.includes(chosen);
  const hint = away
    ? `${chosen.name} isn't licensed in ${region}. Choose someone else, or we'll find an agent for you.`
    : region && !listed.length
      ? `None of the agents above is licensed in ${region} yet. Send this and we'll look for one.`
      : undefined;
  return (
    <div className="field">
      <label htmlFor="agent">
        Preferred agent<small> (optional)</small>
      </label>
      <Select
        id="agent"
        name="agent"
        value={away ? "" : agent}
        onChange={setAgent}
        options={[{ value: "", label: "No preference" }, ...listed.map((a) => ({ value: String(a.id), label: a.name }))]}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? "agent-note" : undefined}
      />
      <Note field="agent" error={error} hint={hint} />
    </div>
  );
}

const problems = {
  failed: "That didn't go through. Your answers are still here, so please try again in a moment.",
  limited: "We've had several requests from this connection. Your answers are still here, so please try again in an hour.",
};

export function EnquiryForm({
  kind,
  aboutTitle,
  next,
  preset,
  live = {},
  phone,
  choice,
}: {
  kind: Kind;
  aboutTitle: string;
  next: { title: string; text: string }[];
  /** An answer to tick in advance. */
  preset?: string;
  /** Options that follow what staff have entered. */
  live?: LiveOptions;
  /** Shown if sending fails. */
  phone?: string;
  /** Agents the client can ask for. Where they live is then asked first, because it decides who can help. */
  choice?: Choice;
}) {
  const [place, setPlace] = useState({ country: "", region: "" });
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<FormResult | null>(null);
  const busy = useRef(false);
  /** One per filled-in form. Sending the same form twice, even after a lost connection, saves it once. */
  const attempt = useRef({ key: "", started: 0 });
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const errors: Errors = result?.status === "invalid" ? result.errors : {};
  const form = forms[kind];

  const begin = () => {
    attempt.current = { key: crypto.randomUUID(), started: Date.now() };
  };
  useEffect(begin, []);

  useEffect(() => {
    if (result?.status === "invalid") formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    if (result?.status === "sent") doneRef.current?.focus();
  }, [result]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const data = new FormData(event.currentTarget);
    const cv = data.get("cv");
    if (cv instanceof File && cv.size > CV_MAX_BYTES) {
      setResult({ status: "invalid", errors: { cv: "This file is over 5 MB. Choose a smaller one." } });
      return;
    }
    busy.current = true;
    setPending(true);
    try {
      const { key, started } = attempt.current;
      setResult(await submitForm(kind, key, (Date.now() - started) / 1000, data));
    } catch {
      setResult({ status: "failed" });
    }
    busy.current = false;
    setPending(false);
  }

  if (result?.status === "sent")
    return (
      <div className="form-done" ref={doneRef} tabIndex={-1}>
        <Icon name="check" />
        <h2>Thank you. We have your request.</h2>
        <p>
          Your reference is <b className="reference">{result.reference}</b>. {form.done}
          {result.mailed && " We're also sending a confirmation to your email address."}
        </p>
        <button
          type="button"
          className="btn btn-ink"
          onClick={() => {
            begin();
            setResult(null);
            setPlace({ country: "", region: "" });
          }}
        >
          Send another
        </button>
      </div>
    );

  return (
    // method="post" keeps answers out of the address bar if the page hasn't finished loading.
    <form className="enquiry" ref={formRef} method="post" onSubmit={onSubmit} noValidate aria-busy={pending}>
      <div>
        {!isLive && (
          <p className="test-note">
            <b>Test form.</b> This website isn&apos;t open for business yet. Please use made-up details, not real ones.
          </p>
        )}
        <noscript>
          <p className="test-note">This form needs JavaScript. Please turn it on, or contact us another way.</p>
        </noscript>
        <section>
          <h2>{aboutTitle}</h2>
          <div className="fields">
            {choice && <Where errors={errors} onPlace={(country, region) => setPlace({ country, region })} />}
            {choice && choice.agents.length > 0 && <PreferredAgent {...choice} {...place} error={errors.agent} />}
            {form.about.filter((f) => f.name !== "agent").map((f) => (
              <Input key={f.name} field={{ ...f, options: live[f.name] ?? f.options }} error={errors[f.name]} preset={f.name === "products" ? preset : undefined} />
            ))}
          </div>
        </section>
        <section>
          <h2>Your details</h2>
          <div className="fields">
            {form.contact.map((f) => (
              <Input key={f.name} field={f} error={errors[f.name]} />
            ))}
            {!choice && <Where errors={errors} />}
          </div>
          <input className="trap" name="company_site" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="consent">
            <label>
              <input
                type="checkbox"
                name="consent"
                value="yes"
                required
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? "consent-note" : undefined}
              />
              <span>
                I agree that {brand.name} may contact me by phone or email about this request. See our{" "}
                <Link href="/privacy">privacy page</Link>.
              </span>
            </label>
            <Note field="consent" error={errors.consent} />
          </div>
        </section>
        <button className="btn btn-gold" aria-disabled={pending}>
          {pending && <span className="spinner" aria-hidden="true" />}
          {pending ? "Sending" : form.submit}
        </button>
        <div role="alert">
          {(result?.status === "failed" || result?.status === "limited") && !pending && (
            <p className="form-failed">
              {problems[result.status]}
              {phone && (
                <>
                  {" "}
                  You can also call <a href={telHref(phone)}>{phone}</a>.
                </>
              )}
            </p>
          )}
          {result?.status === "invalid" && !pending && <p className="form-failed">Please check the highlighted answers.</p>}
        </div>
      </div>
      <aside>
        <h2>What happens next</h2>
        <Steps items={next} />
      </aside>
    </form>
  );
}

/** Reads ?product=term-life so product pages can link here with it already ticked. */
export function QuoteForm({ live, phone }: { live: LiveOptions; phone: string }) {
  const product = useSearchParams().get("product") ?? undefined;
  return (
    <EnquiryForm
      kind="quote"
      aboutTitle="Your cover"
      preset={product}
      live={live}
      phone={phone}
      next={[
        { title: "You get a reference", text: "Keep it in case you need to follow up." },
        { title: "An agent contacts you", text: "They'll ask about your needs and answer your questions." },
        { title: "You compare and decide", text: "There's no obligation to buy." },
      ]}
    />
  );
}
