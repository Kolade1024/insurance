import "server-only";
import nodemailer from "nodemailer";
import { forms, kindLabels, type Kind } from "./forms";
import { isLive, siteUrl } from "./site";

export type MailJob = { id: number; reference: string; kind: Kind; name: string; email: string; country: string; region: string };

const inboxes: Record<Kind, string | undefined> = {
  quote: process.env.NOTIFY_QUOTE,
  contact: process.env.NOTIFY_CONTACT,
  "agent-request": process.env.NOTIFY_AGENT_REQUEST,
  "job-application": process.env.NOTIFY_JOB_APPLICATION,
  "agent-interest": process.env.NOTIFY_AGENT_INTEREST,
};

/** Without these settings the site works, but sends nothing and mustn't promise an email. */
export const mailReady = () => Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM);

function transport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env;
  if (!SMTP_HOST || !MAIL_FROM) throw new Error("Email is not configured. Set SMTP_HOST and MAIL_FROM.");
  const port = Number(SMTP_PORT ?? 465);
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}
const from = () => ({ name: "Everora Life", address: process.env.MAIL_FROM! });
const test = isLive ? "" : "[TEST] ";

export const appUrl = () => process.env.PUBLIC_URL ?? siteUrl;

/** Short messages about someone's account or work. */
export async function sendNote(to: string, subject: string, ...lines: string[]) {
  await transport().sendMail({ from: from(), to, subject: `${test}${subject}`, text: [...lines, `Everora Life\n${siteUrl}`].join("\n\n") });
}
/** Where staff hear about new agent accounts. */
export const agentInbox = () => process.env.NOTIFY_AGENT_INTEREST || process.env.NOTIFY_DEFAULT;

/** Repeats nothing the sender typed, so the form can't be used to send messages to strangers. */
export async function sendConfirmation(job: MailJob) {
  await transport().sendMail({
    from: from(),
    to: job.email,
    subject: `${test}We received your request (${job.reference})`,
    text: [
      "Thank you for contacting Everora Life.",
      `Your reference number is ${job.reference}. Please keep it in case you need to contact us about this request.`,
      forms[job.kind].done,
      "This message confirms that we received your request. It is not a quote, an offer of insurance or proof of cover.",
      "If you didn't send this request, you can ignore this email.",
      `Everora Life\n${siteUrl}`,
    ].join("\n\n"),
  });
}

/** Points staff to the admin page instead of putting the full answers in an inbox. */
export async function sendNotification(job: MailJob) {
  const to = inboxes[job.kind] || process.env.NOTIFY_DEFAULT;
  if (!to) throw new Error("No notification address. Set NOTIFY_DEFAULT.");
  await transport().sendMail({
    from: from(),
    to,
    replyTo: job.email,
    subject: `${test}New ${kindLabels[job.kind].toLowerCase()}: ${job.reference}`,
    text: [
      `${job.name} from ${job.region}, ${job.country} sent a ${kindLabels[job.kind].toLowerCase()}.`,
      `Read it: ${appUrl()}/admin/${job.id}`,
      "Replying to this email writes to the sender.",
    ].join("\n\n"),
  });
}
