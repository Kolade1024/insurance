import type { IconName } from "./icons";

/** What to do in the first hour, by what happened. Order matters in each list. */
export const incidents: { id: string; label: string; icon: IconName; steps: string[]; keep: string[] }[] = [
  {
    id: "crash",
    label: "Car or motorcycle crash",
    icon: "car",
    steps: [
      "Move somewhere safe. Call 911 if anyone is hurt or the road is blocked.",
      "Swap names, plates, phone numbers and insurance details with the other driver.",
      "Photograph all the vehicles, the road and any signs before anything moves.",
      "Call us. Don't agree on who was at fault at the scene.",
    ],
    keep: ["Photos of every vehicle", "The other driver's insurance card", "Police report number", "Names of witnesses"],
  },
  {
    id: "home",
    label: "Damage to my home",
    icon: "home",
    steps: [
      "Get everyone out if there's fire, gas or a sagging ceiling, then call 911.",
      "Stop the damage spreading: shut off the water, cover the roof, board the window.",
      "Photograph every room before you clean up or throw anything away.",
      "Call us before you sign with a contractor.",
    ],
    keep: ["Photos and video, room by room", "Receipts for emergency repairs", "A list of damaged items", "Hotel and meal receipts"],
  },
  {
    id: "flood",
    label: "Flooding",
    icon: "waves",
    steps: [
      "Stay out until officials say it's safe. Keep away from standing water near power.",
      "Photograph the water line on every wall, inside and out.",
      "Move what you can save somewhere dry. Keep samples of carpet and flooring.",
      "Call us the same day. Federal flood claims have a 60-day paperwork deadline.",
    ],
    keep: ["Photos of the water line", "Serial numbers of appliances", "Samples of ruined materials", "Clean-up receipts"],
  },
  {
    id: "boat",
    label: "Boat accident",
    icon: "boat",
    steps: [
      "Account for everyone on board and get life jackets on.",
      "Call for help: 911 on a lake, VHF channel 16 on the coast.",
      "Photograph the damage and note where you were.",
      "Call us before the boat is hauled out or repaired.",
    ],
    keep: ["Your location and the time", "Photos of the hull and motor", "Other boat's registration", "Tow receipt"],
  },
  {
    id: "life",
    label: "A death in the family",
    icon: "heart",
    steps: [
      "Take the time you need. A life claim does not have to start today.",
      "Ask the funeral home for several certified copies of the death certificate.",
      "Call us with the name of the person insured. You don't need the policy number.",
      "We'll fill in the claim form with you and send it to the carrier.",
    ],
    keep: ["Certified death certificate", "Your photo ID", "The policy, if you have it", "Bank details for the payment"],
  },
];

/** Texas Insurance Code, chapter 542. Some policies, federal flood among them, follow other rules. */
export const timeline = [
  { when: "Within 15 days", what: "The carrier confirms it has your claim, starts looking into it and tells you what it needs." },
  { when: "Within 15 business days", what: "Counted from the day it has every document it asked for. The carrier says yes or no in writing." },
  { when: "Within 5 business days of a yes", what: "The carrier sends the payment." },
];

/** Placeholder numbers. Replace with each carrier's real 24-hour claims line. */
export const carrierLines = [
  { name: "Carrier A", phone: "1-800-555-0151" },
  { name: "Carrier B", phone: "1-800-555-0152" },
  { name: "Carrier C", phone: "1-800-555-0153" },
];

export const claimQuestions = [
  { q: "Should I claim for something small?", a: "Compare the repair with your deductible first. If they're close, paying yourself may cost less than a higher price at renewal. Ask us before you file." },
  { q: "Who decides if I get paid?", a: "The carrier does. We file it with you, chase it, and push back when a decision looks wrong." },
  { q: "The offer seems low. What can I do?", a: "Send us the estimate and your photos. We'll ask for a second review. You can also complain to the Texas Department of Insurance at no cost." },
];
