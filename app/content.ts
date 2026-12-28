import { products } from "./products";

/**
 * Business details. `null` means the client hasn't supplied it, and the site shows a visible
 * placeholder instead. Never fill one in with a guess.
 */
export const brand = {
  name: "Everora Life",
  legalName: "Everora Financial Group Inc.",
  description: "Life and health insurance for families in Canada and the United States, explained in plain language.",
  phone: null as string | null,
  email: null as string | null,
  address: null as string | null,
  hours: null as string | null,
  privacyContact: null as string | null,
};

/** Add a line only after checking it on the regulator's own register. */
export const licences: { region: string; holder: string; number: string; regulator: string; checkedOn: string }[] = [];

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export type NavGroup = { label: string; items: { label: string; href: string }[] };

export const nav: NavGroup[] = [
  {
    label: "Products",
    items: [{ label: "All insurance", href: "/insurance" }, ...products.map((p) => ({ label: p.name, href: `/insurance/${p.slug}` }))],
  },
  {
    label: "About",
    items: [
      { label: "About us", href: "/about" },
      { label: "Licences & registration", href: "/licences" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    label: "Careers",
    items: [
      { label: "Open roles", href: "/careers" },
      { label: "Become an agent", href: "/become-an-agent" },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "Find an agent", href: "/find-an-agent" },
      { label: "Common questions", href: "/#questions" },
    ],
  },
];

export const homeQuestions = [
  { q: "How much life insurance do I need?", a: "Add up the debts you'd leave, the years of income your family would miss and any final costs. Then take away savings and cover you already have. An agent can go through it with you." },
  { q: "What's the difference between term and permanent cover?", a: "Term cover lasts for a set number of years. Permanent cover, such as whole life, is designed to last for life and usually costs more." },
  { q: "Will I need a medical exam?", a: "Not always. Some policies rely on health questions, while others ask for a short exam. It depends on your age, your health and the amount." },
  { q: "Does asking for a quote commit me to anything?", a: "No. A quote request starts a conversation. Cover only begins once an insurer accepts your application and confirms it in writing." },
];
