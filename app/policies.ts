/**
 * The words on each /insurance/<slug> page. General descriptions of how these
 * policies usually work: have a licensed agent check them before you publish.
 */
export type PolicyPage = {
  /** Which clip sits at the top of the page. */
  scene: "home" | "drive" | "weekends" | "family";
  headline: string;
  intro: string;
  covers: { title: string; text: string }[];
  excludes: string[];
  price: string[];
  questions: { q: string; a: string }[];
};

export const policyPages: Record<string, PolicyPage> = {
  home: {
    scene: "home",
    headline: "Cover the house and the life inside it",
    intro: "Fire, hail, a burst pipe, a break-in. Home insurance pays to rebuild, replace what you owned, and house you in the meantime.",
    covers: [
      { title: "The building", text: "Repairs or a full rebuild after fire, wind, hail, lightning or a sudden leak." },
      { title: "Your belongings", text: "Furniture, clothes and electronics, including things stolen while you travel." },
      { title: "Somewhere to stay", text: "Hotel and extra living costs while your home can't be lived in." },
      { title: "Liability", text: "Medical and legal costs if someone is hurt on your property." },
    ],
    excludes: ["Flooding from rising water, which needs its own policy", "Earthquakes and ground movement", "Wear, rot and repairs you put off"],
    price: ["What it would cost to rebuild, not what the house would sell for", "The age and material of your roof", "Your wind and hail deductible, often set apart from the main one"],
    questions: [
      { q: "Should I insure it for what I paid?", a: "No. Insure it for the cost of rebuilding. The sale price includes land, and land doesn't burn down." },
      { q: "I live near the coast. Is wind included?", a: "Not always. In parts of the Texas coast, wind and hail are sold as a separate policy. Your agent will check your address." },
    ],
  },
  auto: {
    scene: "drive",
    headline: "Cover every car in the driveway",
    intro: "Texas asks for the minimum. One serious crash can cost far more, so we price the minimum and the sensible option side by side.",
    covers: [
      { title: "Harm to others", text: "Injuries and damage you cause. Texas requires at least 30/60/25." },
      { title: "Your own car", text: "Collision pays for crashes. Comprehensive pays for hail, theft, fire and deer." },
      { title: "Uninsured drivers", text: "Your costs when the driver at fault has no insurance, or too little." },
      { title: "Medical bills", text: "Personal injury protection for you and your passengers, whoever was at fault." },
    ],
    excludes: ["Delivery and rideshare driving, unless you add it", "Belongings stolen from the car, which fall under home", "Breakdowns and normal wear"],
    price: ["Where the car is parked overnight", "Each driver's record and years of experience", "The deductible you choose for collision and comprehensive"],
    questions: [
      { q: "What does 30/60/25 mean?", a: "Up to $30,000 for each injured person, $60,000 for everyone injured in one crash, and $25,000 for damaged property." },
      { q: "Will a claim raise my price?", a: "It can, mostly when you were at fault. Because we compare several carriers, we can shop again at renewal." },
    ],
  },
  boat: {
    scene: "weekends",
    headline: "Cover Saturday, all the way out",
    intro: "Home policies cover very little of a boat. A policy of its own follows the boat from the driveway to the lake and back.",
    covers: [
      { title: "Hull and motor", text: "Collision, sinking, storm, fire and theft." },
      { title: "Towing on the water", text: "A tow back to the dock when the engine quits." },
      { title: "Trailer and gear", text: "The trailer, life jackets, electronics and tackle." },
      { title: "Passengers and others", text: "Injuries on board, and damage to other boats or docks." },
    ],
    excludes: ["Engine wear and poor maintenance", "Racing and paid charters", "Use outside the waters named in your policy"],
    price: ["Length, age and top speed", "Where you keep it and where you use it", "Months of the year it stays out of the water"],
    questions: [
      { q: "Is boat insurance required in Texas?", a: "State law doesn't require it. Marinas and lenders usually do." },
      { q: "Can I pause it for winter?", a: "Some carriers offer a lay-up period that lowers the price while the boat is stored. Ask for it when you get your quote." },
    ],
  },
  business: {
    scene: "home",
    headline: "Cover the work you built",
    intro: "One customer's fall or one night's fire can close a small business. We start with what would stop you trading and build from there.",
    covers: [
      { title: "Customer injuries", text: "General liability for people hurt, or property damaged, by your work." },
      { title: "Premises and stock", text: "The building, equipment and inventory after fire, storm or theft." },
      { title: "Lost income", text: "Earnings and rent while a covered loss keeps you closed." },
      { title: "Your crew", text: "Workers' compensation can be added if you employ people." },
    ],
    excludes: ["Mistakes in professional advice, which need their own cover", "Vehicles owned by the business", "Data breaches, unless you add cyber cover"],
    price: ["What you do and how risky it is", "Yearly revenue and payroll", "Past claims"],
    questions: [
      { q: "Do I need workers' compensation?", a: "Texas leaves it optional for most private employers. Many contracts require it, and going without leaves you open to injury lawsuits." },
      { q: "I run the business from home. Am I covered?", a: "Barely. Home policies limit business equipment and usually exclude customer injuries." },
    ],
  },
  life: {
    scene: "family",
    headline: "Cover the people who count on you",
    intro: "Term life is simple. You choose an amount and a number of years. If you die in that time, the people you name receive the money.",
    covers: [
      { title: "The mortgage", text: "Enough to clear the house, so nobody has to move." },
      { title: "Years of income", text: "Replaces your pay while children are still at home." },
      { title: "Debts and final costs", text: "Loans, cards and funeral expenses." },
      { title: "School", text: "Money set aside for tuition, whenever it starts." },
    ],
    excludes: ["Death after the term ends, unless you renew or convert", "Savings or cash value, which term policies don't build", "Claims where the application left out health facts"],
    price: ["Your age and health on the day you apply", "Whether you use tobacco", "The amount and the length of the term"],
    questions: [
      { q: "How much do I need?", a: "Add up the mortgage, other debts and the years of income your family would miss, then subtract savings. Your agent does this with you." },
      { q: "Will I need a medical exam?", a: "Not always. Some carriers decide from health questions and records, others ask for a short exam. We'll show you both." },
    ],
  },
  motorcycle: {
    scene: "drive",
    headline: "Cover the bike you built",
    intro: "Standard policies price a stock bike. If you've added pipes, bags or a seat that fits, we make sure they're counted.",
    covers: [
      { title: "Harm to others", text: "Injuries and damage you cause, from the Texas minimum upward." },
      { title: "The bike", text: "Crashes, theft, fire and hail." },
      { title: "Custom parts", text: "Aftermarket exhaust, paint, luggage and electronics." },
      { title: "Riding gear", text: "Helmet, jacket and boots damaged in a crash." },
    ],
    excludes: ["Track days and racing", "Parts you haven't told us about", "Riders not listed on the policy, with some carriers"],
    price: ["Engine size and style of bike", "Your riding record and any safety course", "Where it's kept at night"],
    questions: [
      { q: "Does my car insurance cover my bike?", a: "No. A motorcycle needs its own policy, though you can often keep both with one carrier." },
      { q: "Does a safety course help?", a: "Often. Many carriers take a little off for an approved course, so keep the certificate." },
    ],
  },
  flood: {
    scene: "weekends",
    headline: "Cover the water home insurance won't",
    intro: "Home insurance stops at rising water. Flood insurance starts there, for storm surge, overflowing creeks and streets that can't drain.",
    covers: [
      { title: "The structure", text: "Foundation, walls, wiring, plumbing and built-in appliances." },
      { title: "Your belongings", text: "Furniture, clothes and electronics, chosen as a separate amount." },
      { title: "Debris removal", text: "Clearing what the water leaves behind." },
      { title: "Private options", text: "Some carriers offer higher limits and living costs the federal program doesn't." },
    ],
    excludes: ["Water from a burst pipe, which falls under home", "Cars, which need comprehensive cover", "Most things kept in a basement or outdoors"],
    price: ["Your home's elevation and distance to water", "How it was built and when", "Building and contents limits"],
    questions: [
      { q: "How soon does it start?", a: "Federal flood policies usually take 30 days to begin. Waiting until a storm is in the Gulf is too late." },
      { q: "I'm not in a flood zone. Do I need it?", a: "Floods happen outside high-risk zones too, and prices there are often lower. It's worth seeing the number." },
    ],
  },
  umbrella: {
    scene: "family",
    headline: "Cover the day that costs too much",
    intro: "When a claim is bigger than your home or auto limit, the rest can come from your savings. An umbrella policy pays it instead.",
    covers: [
      { title: "Serious crashes", text: "Injury costs above your auto limit." },
      { title: "Accidents at home", text: "A guest, a pool, a dog bite, a fall on the steps." },
      { title: "Legal defense", text: "Lawyers and court costs for covered claims." },
      { title: "Claims on your name", text: "Some lawsuits for libel or slander, depending on the carrier." },
    ],
    excludes: ["Your own injuries or property", "Harm done on purpose", "Business activity"],
    price: ["How much cover you want, sold in steps of $1 million", "Number of homes, cars, boats and drivers", "The limits on your policies underneath"],
    questions: [
      { q: "Can I buy it alone?", a: "Usually not. Carriers want your home and auto policies at certain limits first, so we set them up together." },
      { q: "Is it only for wealthy people?", a: "No. Courts can look at future wages as well as savings. If you drive, host or own a pool, it's worth a look." },
    ],
  },
};
