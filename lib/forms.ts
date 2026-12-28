/**
 * The five public forms: what each one asks, and the checks its answers must pass.
 * The page and the server both read this file, so they can't drift apart.
 */
import { products } from "../app/products.ts";

export const kinds = ["quote", "contact", "agent-request", "job-application", "agent-interest"] as const;
export type Kind = (typeof kinds)[number];

export const kindLabels: Record<Kind, string> = {
  quote: "Quote",
  contact: "Contact",
  "agent-request": "Agent request",
  "job-application": "Job application",
  "agent-interest": "Agent interest",
};

/** Reference numbers start with these, so staff can tell requests apart at a glance. */
export const prefixes: Record<Kind, string> = {
  quote: "EQ",
  contact: "EC",
  "agent-request": "EA",
  "job-application": "EJ",
  "agent-interest": "EI",
};

export const statuses = ["new", "in-progress", "done", "spam"] as const;
export type Status = (typeof statuses)[number];
export const statusLabels: Record<Status, string> = {
  new: "New",
  "in-progress": "In progress",
  done: "Done",
  spam: "Spam",
};

export type Option = { value: string; label: string };
export type Field = {
  name: string;
  label: string;
  type: "text" | "tel" | "email" | "area" | "select" | "radio" | "checks" | "file";
  required?: boolean;
  options?: Option[];
  hint?: string;
  autoComplete?: string;
  /** Shown when the answer is missing. */
  missing?: string;
};

const plain = (...labels: string[]): Option[] => labels.map((label) => ({ value: label, label }));

const languages = plain("English", "French", "Spanish", "Other");
const productOptions = products.map((p) => ({ value: p.slug, label: p.name }));

export const CV_MAX_BYTES = 5 * 1024 * 1024;

const name: Field = { name: "name", label: "Full name", type: "text", required: true, autoComplete: "name", missing: "Enter your name." };
const email: Field = { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" };
const phone: Field = { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel" };

export const forms: Record<Kind, { submit: string; about: Field[]; contact: Field[]; done: string }> = {
  quote: {
    submit: "Request my quote",
    done: "We'll review what you sent and contact you to talk through your options.",
    about: [
      { name: "products", label: "What would you like to talk about?", type: "checks", required: true, missing: "Choose at least one, or “Not sure yet”.", options: [...productOptions, { value: "not-sure", label: "Not sure yet" }] },
      { name: "age", label: "Your age range", type: "select", required: true, missing: "Choose your age range.", options: plain("18 to 29", "30 to 39", "40 to 49", "50 to 59", "60 to 69", "70 or over") },
      { name: "contactTime", label: "Best time to reach you", type: "select", options: plain("Any time", "Morning", "Afternoon", "Evening") },
      { name: "contactBy", label: "How should we reach you?", type: "radio", options: plain("Phone", "Email") },
      { name: "notes", label: "Anything we should know?", type: "area", hint: "Please leave out medical details, Social Insurance or Social Security numbers, and bank details." },
    ],
    contact: [name, email, phone],
  },
  contact: {
    submit: "Send message",
    done: "We'll read your message and reply by email.",
    about: [
      { name: "subject", label: "What is it about?", type: "select", required: true, missing: "Choose a subject.", options: plain("A question about insurance", "An existing request", "Careers", "Privacy or a complaint", "Something else") },
      { name: "message", label: "Your message", type: "area", required: true, missing: "Enter your message.", hint: "Please leave out medical details, Social Insurance or Social Security numbers, and bank details." },
    ],
    contact: [name, email, { ...phone, required: false }],
  },
  "agent-request": {
    submit: "Request an agent",
    done: "We'll look for an agent licensed where you live and put you in touch.",
    about: [
      // Only agents with a public profile can be chosen. The page and the server fill in who that is.
      { name: "agent", label: "Preferred agent", type: "select", options: [] },
      { name: "postal", label: "Postal or ZIP code", type: "text", required: true, autoComplete: "postal-code" },
      { name: "language", label: "Preferred language", type: "select", options: languages },
      { name: "products", label: "What do you need help with?", type: "checks", options: [...productOptions, { value: "not-sure", label: "Not sure yet" }] },
      { name: "notes", label: "Anything the agent should know?", type: "area", hint: "Please leave out medical details and identity numbers." },
    ],
    contact: [name, email, phone],
  },
  "job-application": {
    submit: "Send application",
    done: "We'll read your application and email you about next steps.",
    about: [
      { name: "role", label: "Role", type: "select", required: true, missing: "Choose a role.", options: plain("General application") },
      { name: "intro", label: "Tell us about yourself", type: "area", required: true, missing: "Write a short introduction." },
      { name: "cv", label: "Your CV", type: "file", required: true, missing: "Attach your CV.", hint: "PDF or Word, up to 5 MB." },
    ],
    contact: [name, email, phone],
  },
  "agent-interest": {
    submit: "Send my details",
    done: "We'll contact you to talk about what's involved.",
    about: [
      { name: "licensed", label: "Do you hold an insurance licence?", type: "select", required: true, missing: "Choose an answer.", options: plain("Yes", "No", "I'm studying for one") },
      { name: "licensedWhere", label: "If so, where?", type: "text", hint: "The provinces or states on your licence." },
      { name: "experience", label: "Experience in insurance or sales", type: "select", required: true, missing: "Choose your experience.", options: plain("None yet", "Under 2 years", "2 to 5 years", "Over 5 years") },
      { name: "hours", label: "Full or part time?", type: "radio", options: plain("Full time", "Part time", "Not sure") },
      { name: "notes", label: "What interests you about this work?", type: "area" },
    ],
    contact: [name, email, phone],
  },
};

export const countries = [
  { value: "CA", label: "Canada" },
  { value: "US", label: "United States" },
] as const;

export const regions: Record<string, string[]> = {
  CA: ["Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan", "Yukon"],
  US: ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"],
};

const SHORT = 160;
const LONG = 3000;

export const isEmail = (value: string) => value.length <= 254 && /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\.]{2,}$/.test(value);
export const isPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").length;
  return digits >= 10 && digits <= 15 && !/[^\d\s()+.\-x]/i.test(value);
};
export const isName = (value: string) => value.length > 0 && value.length <= SHORT && !/https?:|www\.|[<>]/i.test(value);

export type Clean = {
  name: string;
  email: string;
  phone: string;
  country: string;
  region: string;
  answers: Record<string, string | string[]>;
};

/** Options that depend on what staff have entered, by field name. They replace the ones listed above. */
export type LiveOptions = Record<string, Option[]>;

/** Checks everything except the contents of an uploaded file. */
export function validate(kind: Kind, form: FormData, live: LiveOptions = {}): { errors: Record<string, string>; clean: Clean } {
  const errors: Record<string, string> = {};
  const text = (field: string, max: number) => {
    const value = form.get(field);
    if (typeof value !== "string") return "";
    const trimmed = value.replace(/\r\n/g, "\n").trim();
    if (trimmed.length > max) errors[field] = `Keep this under ${max} characters.`;
    return trimmed.slice(0, max);
  };

  const clean: Clean = {
    name: text("name", SHORT).replace(/\s+/g, " "),
    email: text("email", 254).toLowerCase(),
    phone: text("phone", 40),
    country: text("country", 2),
    region: text("region", 60),
    answers: {},
  };

  if (!clean.name) errors.name = "Enter your name.";
  else if (!isName(clean.name)) errors.name = "Enter your name without links or symbols.";
  if (!isEmail(clean.email))
    errors.email = "Enter an email address like name@example.com.";

  const phoneRequired = forms[kind].contact.some((f) => f.name === "phone" && f.required);
  if ((phoneRequired || clean.phone) && !isPhone(clean.phone))
    errors.phone = "Enter a phone number with area code.";

  if (!regions[clean.country]) errors.country = "Choose a country.";
  else if (!regions[clean.country].includes(clean.region))
    errors.region = clean.country === "CA" ? "Choose a province or territory." : "Choose a state.";
  if (form.get("consent") !== "yes") errors.consent = "Tick the box so we can contact you.";

  for (const listed of forms[kind].about) {
    const field = { ...listed, options: live[listed.name] ?? listed.options };
    if (field.type === "file") continue;
    if (field.type === "checks") {
      const allowed = new Set(field.options!.map((o) => o.value));
      const chosen = [...new Set(form.getAll(field.name).map(String))].filter((v) => allowed.has(v));
      if (field.required && !chosen.length) errors[field.name] = field.missing!;
      clean.answers[field.name] = chosen;
      continue;
    }
    const value = text(field.name, field.type === "area" ? LONG : SHORT);
    if (field.options && value && !field.options.some((o) => o.value === value)) errors[field.name] = "Choose one of the options.";
    else if (field.required && !value) errors[field.name] ??= field.missing ?? "Fill this in.";
    clean.answers[field.name] = value;
  }

  if (kind === "agent-request" && regions[clean.country]) {
    const postal = String(clean.answers.postal).toUpperCase();
    clean.answers.postal = postal;
    if (clean.country === "CA" && !/^[A-Z]\d[A-Z][ -]?\d[A-Z]\d$/.test(postal)) errors.postal = "Enter a postal code like K1A 0B1.";
    if (clean.country === "US" && !/^\d{5}(-\d{4})?$/.test(postal)) errors.postal = "Enter a 5-digit ZIP code.";
  }

  return { errors, clean };
}

/** An answer as staff should read it. */
export function answerText(kind: Kind, field: string, value: unknown): string {
  const options = forms[kind].about.find((f) => f.name === field)?.options;
  const label = (v: unknown) => options?.find((o) => o.value === v)?.label ?? String(v ?? "");
  return Array.isArray(value) ? value.map(label).join(", ") : label(value);
}
