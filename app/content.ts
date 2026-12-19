import type { IconName } from "./icons";

/**
 * Everything you would change to rebrand the site lives in this file.
 * The name, phone number, prices, carriers and statistics are placeholders.
 */
export const brand = {
  name: "YourBrand",
  // 800-555-01xx numbers are reserved for fictional use. Swap in the real one.
  phone: "1-800-555-0199",
  // example.com never receives mail. Swap in the real address.
  email: "hello@example.com",
  hours: "Monday to Friday 8am to 7pm, Saturday 9am to 2pm",
  description:
    "One life, every policy. Compared across top carriers by a licensed agent near you.",
};

export const telHref = (phone: string) => `tel:${phone.replaceAll("-", "")}`;

export const nav = [
  { label: "Insurance", href: "/insurance" },
  { label: "Find an agent", href: "/find-an-agent" },
  { label: "Claims", href: "/claims" },
  { label: "About", href: "/about" },
];

export const hero = {
  lead: "We cover your",
  sub: ["One life, every policy. Compared across top carriers", "by a licensed agent near you."],
  stat: { value: "2,300+", label: ["families covered", "across Texas"] },
};

export type Scene = {
  id: string;
  /** Completes "We cover your ___" */
  word: string;
  policy: string;
  icon: IconName;
  carrier: string;
  price: number;
  tag: { title: string; detail: string };
  /** Where the tag sits on the footage: [seconds, x%, y%], followed over time. */
  track: [number, number, number][];
  /** Horizontal point (0-1) kept in view when a narrow screen crops the footage. */
  focus: number;
};

export const scenes: Scene[] = [
  {
    id: "home",
    word: "home",
    policy: "Home",
    icon: "home",
    carrier: "Carrier A",
    price: 89,
    tag: { title: "Dwelling", detail: "$450K covered" },
    track: [[0, 32.5, 67], [5, 33.5, 63]],
    focus: 0.36,
  },
  {
    id: "drive",
    word: "drive",
    policy: "Auto",
    icon: "car",
    carrier: "Carrier B",
    price: 74,
    tag: { title: "2 cars", detail: "renews Dec 1" },
    track: [[0, 53, 72.5], [2.5, 52, 64], [5, 52, 68.5], [6.2, 52, 71], [7, 53, 72.5]],
    focus: 0.5,
  },
  {
    id: "weekends",
    word: "weekends",
    policy: "Boat",
    icon: "boat",
    carrier: "Carrier B",
    price: 42,
    tag: { title: "Vessel", detail: "towing included" },
    track: [[0, 60, 63.5], [2.5, 65, 63.5], [6.2, 70, 63.5], [7, 60, 63.5]],
    focus: 0.64,
  },
  {
    id: "family",
    word: "family",
    policy: "Life",
    icon: "heart",
    carrier: "Carrier C",
    price: 31,
    tag: { title: "$1M term", detail: "20 years" },
    track: [[0, 50, 66]],
    focus: 0.46,
  },
];

/** Clockwise from the top of the wheel. Each slug is a page at /insurance/<slug>. */
export const policies: {
  slug: string;
  label: string;
  icon: IconName;
  price: number;
  line: string;
}[] = [
  { slug: "home", label: "Home", icon: "home", price: 89, line: "The building, your things, and a place to stay during repairs" },
  { slug: "auto", label: "Auto", icon: "car", price: 74, line: "Crashes, theft, hail, and the other driver's bills" },
  { slug: "boat", label: "Boat", icon: "boat", price: 42, line: "Hull, motor and trailer, on the water or in the driveway" },
  { slug: "business", label: "Business", icon: "briefcase", price: 128, line: "Your premises, your stock, and claims from customers" },
  { slug: "life", label: "Life", icon: "heart", price: 31, line: "A lump sum for the people who rely on your income" },
  { slug: "motorcycle", label: "Motorcycle", icon: "motorcycle", price: 26, line: "The bike, the gear, and the parts you added" },
  { slug: "flood", label: "Flood", icon: "waves", price: 47, line: "Rising water, which home insurance leaves out" },
  { slug: "umbrella", label: "Umbrella", icon: "umbrella", price: 18, line: "Extra liability above your home and auto limits" },
];

/** Bundle discounts, largest first: hold at least this many policies, get this much off. */
export const discounts = [
  { policies: 8, off: 0.15 },
  { policies: 4, off: 0.1 },
  { policies: 2, off: 0.05 },
];

export function priceOf(chosen: { price: number }[]) {
  const total = chosen.reduce((sum, p) => sum + p.price, 0);
  const off = discounts.find((d) => chosen.length >= d.policies)?.off ?? 0;
  const bundled = Math.round(total * (1 - off));
  return { total, bundled, saving: total - bundled, percent: Math.round(off * 100) };
}

const all = priceOf(policies);

export const bundle = {
  title: "Bundle all eight and pay less",
  ...all,
  note: `${policies.length} policies, one bundle, ${all.percent}% off`,
};
