import { brand } from "./content.ts";

/** Starting text for the privacy and terms pages. It describes what this website actually does. */
export const privacy = {
  intro: "What we collect, why we need it and how to have it removed.",
  clauses: [
    { title: "What we collect", text: "We collect what you enter in a form: your name, email address, phone number, province or state, and your answers. Job applicants also send a CV. Agents who have an account give us their licence numbers.\n\nPlease don't send medical details, Social Insurance or Social Security numbers, or bank details through this website." },
    { title: "How we use it", text: "We use it to answer your request, connect you with an agent or consider your application. We don't sell it." },
    { title: "Who sees it", text: "Our staff, and the agent who handles your request. Our hosting and email providers store and deliver it for us, and may do so outside your province, state or country." },
    { title: "Agent profiles", text: "Agents can choose to show their name, photo, introduction, languages and the places where they're licensed on this website. They can take this down at any time, which deletes the photo." },
    { title: "How long we keep it", text: "We keep requests and CVs for as long as we need them to help you or to meet the law. You can ask us to delete yours." },
    { title: "Cookies and spam protection", text: "This website doesn't set advertising or analytics cookies. Agents and staff get one cookie that keeps them signed in. When you send a form or sign in, we keep a scrambled version of your internet address for about a day, to limit spam." },
    { title: "Your choices", text: "You can ask for a copy of your details, a correction or a deletion. Send us a message from the contact page and choose “Privacy or a complaint”. The law may require us to keep some records." },
  ],
};

export const terms = {
  intro: "In short: this website gives you information. Only a policy issued by an insurer gives you cover.",
  clauses: [
    { title: "Who we are", text: `${brand.name} is a trading name of ${brand.legalName}` },
    { title: "Information, not advice", text: "Pages here describe insurance in general terms. They aren't financial, legal, tax or medical advice, and they don't take your situation into account." },
    { title: "When cover starts", text: "Sending a form doesn't start, change or cancel any policy. Cover begins only when an insurer accepts your application and confirms it in writing." },
    { title: "What your policy says", text: "If anything here differs from your policy, your policy is what counts." },
    { title: "Where we can help", text: "Products and services are available only where we and our agents are licensed." },
  ],
};
