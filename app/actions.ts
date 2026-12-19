"use server";

import { policies } from "./content";
import { incidents } from "./claims-content";

export type FormResult =
  | { status: "invalid"; errors: Record<string, string> }
  /** "preview" means no destination is configured, so nothing left this server. */
  | { status: "sent" | "preview" | "failed" };

const MAX = 2000;

/**
 * Receives the quote and claim forms and forwards them as JSON to FORM_WEBHOOK_URL
 * (Zapier, Make, a CRM, or your own endpoint).
 */
export async function submitForm(kind: "quote" | "claim", form: FormData): Promise<FormResult> {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim().slice(0, MAX) : "";
  };

  // Hidden from people. Only bots fill it in, and they get no hint that it was ignored.
  if (text("company_site")) return { status: "sent" };

  const data: Record<string, string | string[]> = {
    name: text("name"),
    phone: text("phone"),
    email: text("email"),
    zip: text("zip"),
    notes: text("notes"),
  };
  const errors: Record<string, string> = {};

  if (!data.name) errors.name = "Enter your name.";
  if (text("phone").replace(/\D/g, "").length < 10) errors.phone = "Enter a 10-digit phone number.";
  if (!/^\S+@\S+\.\S+$/.test(text("email"))) errors.email = "Enter an email address like name@example.com.";
  if (!/^\d{5}$/.test(text("zip"))) errors.zip = "Enter a 5-digit ZIP code.";

  if (kind === "quote") {
    const known = new Set(policies.map((p) => p.slug));
    const chosen = form.getAll("policies").map(String).filter((slug) => known.has(slug));
    if (!chosen.length) errors.policies = "Choose at least one policy.";
    data.policies = chosen;
    data.contactBy = text("contactBy") === "email" ? "email" : "phone";
    data.agent = text("agent");
  } else {
    if (!incidents.some((i) => i.id === text("incident"))) errors.incident = "Choose what happened.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text("date"))) errors.date = "Enter the date it happened.";
    if (!data.notes) errors.notes = "Tell us what happened in a sentence or two.";
    data.incident = text("incident");
    data.date = text("date");
  }

  if (Object.keys(errors).length) return { status: "invalid", errors };

  const url = process.env.FORM_WEBHOOK_URL;
  if (!url) return { status: "preview" };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, ...data }),
      signal: AbortSignal.timeout(10_000),
    });
    return { status: response.ok ? "sent" : "failed" };
  } catch {
    return { status: "failed" };
  }
}
