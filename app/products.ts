import type { IconName } from "./icons";

/**
 * Product pages and form options. Every product is a proposal until the client confirms it,
 * so each page shows a notice while `offered` is "unconfirmed". Staff change this, and the wording, in /admin/content.
 * The wording is general and needs a licensed agent's review before launch.
 */
export const offeredLabels = {
  unconfirmed: "Not confirmed yet",
  CA: "Canada only",
  US: "United States only",
  both: "Canada and the United States",
  none: "Not offered (hides the page)",
} as const;
export type Offered = keyof typeof offeredLabels;

export type Product = {
  slug: string;
  name: string;
  icon: IconName;
  /** One line for menus and cards. */
  line: string;
  headline: string;
  intro: string;
  /** Where the client sells it. */
  offered: Offered;
  covers: { title: string; text: string }[];
  limits: string[];
  price: string[];
  questions: { q: string; a: string }[];
};

export const products: Product[] = [
  {
    slug: "term-life",
    name: "Term life",
    icon: "clock",
    line: "A set amount for a set number of years",
    headline: "Cover for the years that matter most",
    intro: "Choose an amount and a number of years. If you die during that time, the people you name receive the money.",
    offered: "unconfirmed",
    covers: [
      { title: "The mortgage or rent", text: "Money to keep the family in their home." },
      { title: "Everyday income", text: "Helps replace your pay while children are still growing up." },
      { title: "Debts", text: "Loans and cards that would otherwise fall to someone else." },
      { title: "Education", text: "Money set aside for school, whenever it starts." },
    ],
    limits: ["Cover ends when the term does, unless you renew or convert it", "It doesn't build savings or cash value", "A claim can be refused if the application left out important facts"],
    price: ["Your age and health when you apply", "Whether you smoke or use nicotine", "The amount and the length of the term"],
    questions: [
      { q: "How long should the term be?", a: "Many people match it to their longest commitment, such as the years left on a mortgage or until the youngest child finishes school." },
      { q: "What happens when the term ends?", a: "Some policies can be renewed, usually at a higher price, or converted to permanent cover. Ask about both before you choose." },
    ],
  },
  {
    slug: "whole-life",
    name: "Whole life",
    icon: "infinity",
    line: "Lifelong cover with steady payments",
    headline: "Cover that doesn't run out",
    intro: "Whole life is designed to stay in place for life, with payments set at the start and a cash value that grows over time.",
    offered: "unconfirmed",
    covers: [
      { title: "Lifelong protection", text: "Pays out whenever you die, as long as the policy stays in force." },
      { title: "Predictable payments", text: "The price is normally fixed when the policy begins." },
      { title: "Cash value", text: "Part of the policy builds value you may be able to use later." },
      { title: "Something to leave behind", text: "Money for family, a cause or final costs." },
    ],
    limits: ["It costs more than term cover for the same amount", "Cash value builds slowly in the early years", "Borrowing against the policy reduces what your family receives"],
    price: ["Your age and health when you apply", "The amount of cover", "How many years you choose to pay for"],
    questions: [
      { q: "Is whole life better than term?", a: "Neither is better for everyone. Term suits needs that end, such as a mortgage. Whole life suits needs that don't, such as final costs or leaving money behind." },
      { q: "What if I stop paying?", a: "It depends on the policy. Some let you use the cash value to keep reduced cover. Stopping early can mean losing money, so ask before you decide." },
    ],
  },
  {
    slug: "universal-life",
    name: "Universal life",
    icon: "sliders",
    line: "Permanent cover you can adjust",
    headline: "Permanent cover with room to change",
    intro: "Universal life combines long-term insurance with a savings part, and gives you some freedom over how much you pay and when.",
    offered: "unconfirmed",
    covers: [
      { title: "Long-term protection", text: "Designed to last for life when the policy is properly funded." },
      { title: "Flexible payments", text: "Pay more or less, within the limits of the policy." },
      { title: "A savings part", text: "Money above the cost of insurance can grow inside the policy." },
      { title: "Changes along the way", text: "You may be able to adjust the amount of cover as life changes." },
    ],
    limits: ["If you pay too little, the policy can end", "Growth isn't always guaranteed", "Fees and insurance costs can rise over time"],
    price: ["Your age and health when you apply", "The amount of cover and how it's structured", "How much you put into the savings part"],
    questions: [
      { q: "Who does it suit?", a: "People who need lifelong cover, understand how the savings part works and will review the policy regularly." },
      { q: "Are there tax rules?", a: "Yes, and they differ between Canada and the United States. Speak to a qualified tax adviser before you rely on any tax benefit." },
    ],
  },
  {
    slug: "critical-illness",
    name: "Critical illness",
    icon: "pulse",
    line: "A lump sum if you become seriously ill",
    headline: "Money to help you focus on getting better",
    intro: "If you're diagnosed with an illness named in the policy, and meet its conditions, you receive a lump sum to use as you choose.",
    offered: "unconfirmed",
    covers: [
      { title: "Time off work", text: "Helps with bills while you or a partner step back." },
      { title: "Treatment costs", text: "Travel, medicine or care your health plan doesn't pay for." },
      { title: "Changes at home", text: "Equipment, childcare or help around the house." },
      { title: "Breathing room", text: "The money is yours. You don't have to show receipts." },
    ],
    limits: ["Only the illnesses named in the policy are covered", "Most policies ask you to survive a set number of days after diagnosis", "Conditions you had before applying may be left out"],
    price: ["Your age, health and family history", "Whether you smoke or use nicotine", "The amount and the length of cover"],
    questions: [
      { q: "Which illnesses are covered?", a: "Many policies include certain cancers, heart attacks and strokes. The full list and the definitions vary, so read them before you buy." },
      { q: "How is it different from disability insurance?", a: "Critical illness pays one lump sum after a diagnosis. Disability insurance pays a regular income while you can't work." },
    ],
  },
  {
    slug: "disability",
    name: "Disability",
    icon: "briefcase",
    line: "An income when you can't work",
    headline: "Protect the pay everything depends on",
    intro: "If illness or injury stops you working, disability insurance pays part of your income until you recover or the benefit period ends.",
    offered: "unconfirmed",
    covers: [
      { title: "Monthly income", text: "A regular payment, usually a share of what you earned." },
      { title: "Illness and injury", text: "Many policies cover both, on or off the job." },
      { title: "Short or long absences", text: "Choose cover for months, years or up to retirement age." },
      { title: "Self-employed people", text: "Useful when there's no employer plan behind you." },
    ],
    limits: ["Payments begin after a waiting period", "It replaces part of your income, not all of it", "Policies define “unable to work” in different ways"],
    price: ["The work you do and what you earn", "Your age and health", "The waiting period and how long payments last"],
    questions: [
      { q: "I have cover through work. Is that enough?", a: "It may be. Check how much it pays, for how long, and whether it ends if you change jobs." },
      { q: "What does a longer waiting period do?", a: "It usually lowers the price, because you cover the first weeks or months yourself." },
    ],
  },
  {
    slug: "health",
    name: "Health",
    icon: "cross",
    line: "Help with everyday medical costs",
    headline: "Help with the costs of staying well",
    intro: "Health cover works very differently in Canada and the United States. We'll start with where you live and what you already have.",
    offered: "unconfirmed",
    covers: [
      { title: "In Canada", text: "Private plans can add to your provincial plan, with help for prescriptions, dental and vision care." },
      { title: "In the United States", text: "Plans can help pay for doctors, hospital care and prescriptions." },
      { title: "Families", text: "One plan can often cover a partner and children." },
      { title: "Between jobs", text: "Options if you're losing cover from an employer." },
    ],
    limits: ["Plans set yearly or per-visit limits", "You may pay part of each cost yourself", "Some plans have waiting periods or enrolment dates"],
    price: ["Where you live and who is covered", "Your age", "The level of cover and what you pay yourself"],
    questions: [
      { q: "Do I need private cover in Canada?", a: "Provincial plans pay for many doctor and hospital services, but often not for dental, vision or prescriptions. A private plan can help with those." },
      { q: "Can I join a US plan at any time?", a: "Not always. Many plans have a yearly enrolment period, with exceptions for events such as losing other cover, marriage or a new baby." },
    ],
  },
  {
    slug: "final-expense",
    name: "Final expense",
    icon: "leaf",
    line: "A smaller policy for funeral costs",
    headline: "One less thing for them to worry about",
    intro: "A smaller life insurance policy meant for funeral costs and last bills. In Canada it's often called funeral insurance.",
    offered: "unconfirmed",
    covers: [
      { title: "The funeral", text: "Service, burial or cremation." },
      { title: "Last bills", text: "Medical, legal or household costs that remain." },
      { title: "Travel", text: "Helping family get there." },
      { title: "Simple applications", text: "Some policies ask a few health questions instead of an exam." },
    ],
    limits: ["Amounts are smaller than other life insurance", "Some policies pay a reduced amount in the first years", "Over a long time you could pay in more than the policy pays out"],
    price: ["Your age when you apply", "Your health, for policies that ask about it", "The amount of cover"],
    questions: [
      { q: "Who receives the money?", a: "The person you name in the policy. They can normally use it for any purpose, so tell them what you would like." },
      { q: "Do I need it if I already have life insurance?", a: "Perhaps not. If your policy will still be in place and is large enough, it can pay for final costs too." },
    ],
  },
];
