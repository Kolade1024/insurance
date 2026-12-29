/**
 * Website text that staff can edit. One list describes every section: the editor draws its boxes
 * from it, the server checks saves against it, and pages fall back to its defaults.
 */
import { homeQuestions } from "../app/content.ts";
import * as legal from "../app/legal.ts";
import { offeredLabels, products, type Product } from "../app/products.ts";

export type Item = Record<string, string>;
export type Value = Record<string, string | string[] | Item[]>;
export type ContentField = {
  name: string;
  label: string;
  /** line: one line. text: paragraphs. lines: one entry per line. choice: a menu. list: repeated groups. */
  type: "line" | "date" | "text" | "lines" | "choice" | "list";
  hint?: string;
  options?: Record<string, string>;
  fields?: ContentField[];
  /** What one entry of a list is called. */
  item?: string;
  required?: boolean;
};
export type Section = { id: string; label: string; group: string; hint?: string; permission?: "licences" | "legal"; fields: ContentField[]; defaults: Value };

const line = (name: string, label: string, hint?: string): ContentField => ({ name, label, type: "line", hint });
const area = (name: string, label: string, hint?: string): ContentField => ({ name, label, type: "text", hint });
const must = (field: ContentField): ContentField => ({ ...field, required: true });
const questions: ContentField = { name: "questions", label: "Questions", type: "list", item: "question", fields: [must(line("q", "Question")), must(area("a", "Answer"))] };

const pageText = {
  home: ["Home", "Cover for the people who count on you", "Life and health insurance for families in Canada and the United States, explained in plain language."],
  about: ["About", "Insurance, explained by people who listen", "Everora Life helps individuals and families in Canada and the United States choose life and health insurance."],
  insurance: ["Insurance products", "Find the cover that fits", "Each page explains what a policy is for, what it leaves out and what affects the price."],
  "find-an-agent": ["Find an agent", "Find an agent", "Agents can only advise where they're licensed. Tell us where you live and we'll look for the right person."],
  quote: ["Get a quote", "Get a quote", "Tell us what you'd like to protect and how to reach you. It doesn't commit you to anything."],
  careers: ["Careers", "Work that helps families plan ahead", "See our open roles, or send a general application and tell us what you're good at."],
  "become-an-agent": ["Become an agent", "Help families plan ahead", "Agents listen, explain and help people choose cover they understand. Here's what it takes to become one."],
  contact: ["Contact", "Contact us", "Ask a question, follow up on a request or tell us how we could do better."],
} as const;
export type PageId = keyof typeof pageText;

export const sections: Section[] = [
  {
    id: "contact",
    label: "Contact details",
    group: "Business",
    fields: [line("phone", "Phone"), line("email", "Public email"), line("address", "Office address"), line("hours", "Opening hours", "Include the time zone."), line("privacyContact", "Privacy contact", "Who people write to about their personal details."), line("registration", "Company registration", "The number, and where the company is registered.")],
    defaults: { phone: "", email: "", address: "", hours: "", privacyContact: "", registration: "" },
  },
  {
    id: "licences",
    label: "Company licences",
    group: "Business",
    permission: "licences",
    hint: "Add a licence only after you've found it on the regulator's own register.",
    fields: [{
      name: "licences", label: "Licences", type: "list", item: "licence",
      fields: [must(line("region", "Province or state")), must(line("holder", "Licence holder")), must(line("number", "Licence number")), must(line("regulator", "Regulator")), must({ name: "checkedOn", label: "Date you checked the register", type: "date" })],
    }],
    defaults: { licences: [] },
  },
  { id: "company", label: "Company story", group: "Business", fields: [area("story", "Our story", "Founding year, mission and what you care about."), area("team", "Our team", "Names and roles of people who agreed to appear.")], defaults: { story: "", team: "" } },
  {
    id: "careers",
    label: "Jobs and agent offer",
    group: "Business",
    fields: [
      { name: "roles", label: "Open roles", type: "list", item: "role", fields: [must(line("title", "Job title")), must(line("location", "Location")), must(line("type", "Job type", "Like full time.")), must(area("summary", "Summary"))] },
      area("offer", "What you offer agents", "Training, licensing support and part-time options. Don't promise earnings."),
      area("requirements", "What agents need to join"),
    ],
    defaults: { roles: [], offer: "", requirements: "" },
  },
  ...(["privacy", "terms"] as const).map((id): Section => ({
    id,
    label: id === "privacy" ? "Privacy" : "Terms",
    group: "Legal pages",
    permission: "legal",
    hint: "Ask a lawyer to check the wording. The privacy page must match what the website really does.",
    fields: [must(area("intro", "Introduction")), { name: "clauses", label: "Sections", type: "list", item: "section", fields: [must(line("title", "Heading")), must(area("text", "Text", "Leave an empty line to start a new paragraph."))] }],
    defaults: legal[id],
  })),
  { id: "questions", label: "Home page questions", group: "Page text", fields: [questions], defaults: { questions: homeQuestions } },
  ...Object.entries(pageText).map(([id, [label, title, intro]]): Section => ({ id: `page-${id}`, label, group: "Page text", fields: [must(line("title", "Headline")), must(area("intro", "Introduction"))], defaults: { title, intro } })),
  ...products.map((p): Section => ({
    id: `product-${p.slug}`,
    label: p.name,
    group: "Products",
    hint: "Ask a licensed agent to check any wording you change.",
    fields: [
      { name: "offered", label: "Where you sell it", type: "choice", options: offeredLabels },
      must(line("line", "Short description", "Used on cards and menus.")),
      must(line("headline", "Headline")),
      must(area("intro", "Introduction")),
      { name: "covers", label: "What it can help with", type: "list", item: "point", fields: [must(line("title", "Title")), must(line("text", "Text"))] },
      { name: "limits", label: "What to watch for", type: "lines", hint: "One per line." },
      { name: "price", label: "What affects the price", type: "lines", hint: "One per line." },
      questions,
    ],
    defaults: { offered: p.offered, line: p.line, headline: p.headline, intro: p.intro, covers: p.covers, limits: p.limits, price: p.price, questions: p.questions },
  })),
];

const MAX = { line: 300, text: 5000, lines: 300 };
const MAX_ENTRIES = 80;

/** Keeps only known fields, trimmed. Empty list entries are dropped. */
export function cleanSection(section: Section, input: unknown): { value: Value; error: string | null } {
  let error: string | null = null;
  const text = (field: ContentField, raw: unknown) => {
    const value = (typeof raw === "string" ? raw : "").replace(/\r\n/g, "\n").trim();
    const max = field.type === "text" ? MAX.text : MAX.line;
    if (value.length > max) error ??= `${field.label} is too long. Keep it under ${max} characters.`;
    if (field.type === "choice" && !Object.hasOwn(field.options!, value)) error ??= `Choose an option for “${field.label}”.`;
    return field.type === "text" ? value : value.replace(/\s+/g, " ");
  };
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const value: Value = {};
  for (const field of section.fields) {
    const raw = source[field.name];
    if (field.type === "lines") {
      value[field.name] = (Array.isArray(raw) ? raw : []).slice(0, MAX_ENTRIES).map((l) => String(l).trim().slice(0, MAX.lines)).filter(Boolean);
    } else if (field.type === "list") {
      value[field.name] = (Array.isArray(raw) ? raw : []).slice(0, MAX_ENTRIES).flatMap((entry: Record<string, unknown> | null) => {
        const item = Object.fromEntries(field.fields!.map((f) => [f.name, text(f, entry?.[f.name])]));
        if (!Object.values(item).some(Boolean)) return [];
        const gap = field.fields!.find((f) => f.required && !item[f.name]);
        if (gap) error ??= `Fill in “${gap.label}” for every ${field.item}.`;
        return [item];
      });
    } else {
      value[field.name] = text(field, raw);
      if (field.required && !value[field.name]) error ??= `Fill in “${field.label}”.`;
    }
  }
  if (section.id === "contact" && value.email && !/^\S+@\S+\.\S+$/.test(String(value.email))) error ??= "Enter an email address like name@example.com.";
  if (section.id === "licences")
    for (const l of value.licences as Item[]) if (!/^\d{4}-\d{2}-\d{2}$/.test(l.checkedOn) || Number.isNaN(Date.parse(l.checkedOn)) || Date.parse(l.checkedOn) > Date.now()) error ??= "Choose the date you checked each licence.";
  return { value, error };
}

type Legal = { intro: string; clauses: { title: string; text: string }[] };
export type SiteContent = {
  contact: { phone: string; email: string; address: string; hours: string; privacyContact: string; registration: string };
  licences: { region: string; holder: string; number: string; regulator: string; checkedOn: string }[];
  company: { story: string; team: string };
  careers: { roles: { title: string; location: string; type: string; summary: string }[]; offer: string; requirements: string };
  questions: { q: string; a: string }[];
  privacy: Legal;
  terms: Legal;
  pages: Record<PageId, { title: string; intro: string }>;
  /** Only the ones on sale or not confirmed yet. */
  products: Product[];
};

/** Saved values over the defaults. */
export function mergeContent(saved: Record<string, Value>): SiteContent {
  const of = (id: string) => {
    const section = sections.find((s) => s.id === id)!;
    return { ...section.defaults, ...Object.fromEntries(Object.entries(saved[id] ?? {}).filter(([name]) => name in section.defaults)) };
  };
  return {
    contact: of("contact") as SiteContent["contact"],
    licences: of("licences").licences as SiteContent["licences"],
    company: of("company") as SiteContent["company"],
    careers: of("careers") as SiteContent["careers"],
    questions: of("questions").questions as SiteContent["questions"],
    privacy: of("privacy") as Legal,
    terms: of("terms") as Legal,
    pages: Object.fromEntries(Object.keys(pageText).map((id) => [id, of(`page-${id}`)])) as SiteContent["pages"],
    products: products.map((p) => ({ ...p, ...of(`product-${p.slug}`) }) as Product).filter((p) => p.offered !== "none"),
  };
}
