"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { approveProfile, publishProfile, removeProfile, returnProfile } from "@/lib/agents";
import { createToken, endAllSessions, requireUser } from "@/lib/auth";
import { findSection, resetContent, saveContent } from "@/lib/content";
import { cleanSection } from "@/lib/content-fields";
import { isEmail, isName, isPhone, regions, statuses } from "@/lib/forms";
import { appUrl, sendNote } from "@/lib/mail";
import { can, roles, type Role, type UserStatus } from "@/lib/roles";
import { addNote, assign, assignable, find, sendEmails, update } from "@/lib/submissions";
import { assigneesFor, checkLicence, createUser, decide, findUser, licencesOf, saveLicence, setRole } from "@/lib/users";
import type { State } from "../action-form";

const ok = (message: string): State => {
  refresh();
  return { ok: true, message };
};
const bad = (message: string): State => ({ ok: false, message });
const request = async (id: number) => (Number.isInteger(id) ? find(id) : null);
const person = async (id: number) => (Number.isInteger(id) ? findUser(id) : null);

/* ---------- Requests ---------- */

export async function updateSubmission(id: number, _: State, form: FormData): Promise<State> {
  const user = await requireUser("requests");
  const status = statuses.find((s) => s === form.get("status"));
  const row = await request(id);
  if (!row || !status) return bad("Choose a status.");
  await update(row, status, String(form.get("note") ?? "").trim().slice(0, 5000), user);
  return ok("Saved.");
}

export async function resendEmails(id: number): Promise<State> {
  await requireUser("requests");
  const row = await request(id);
  if (!row) return bad("Request not found.");
  await sendEmails(row, { confirmed: Boolean(row.confirmed_at), notified: Boolean(row.notified_at) });
  const now = await find(id);
  return now?.confirmed_at && now.notified_at ? ok("Emails sent.") : bad("Some emails still failed. Check the email settings on the server.");
}

export async function assignRequest(id: number, _: State, form: FormData): Promise<State> {
  const user = await requireUser("requests");
  const row = await request(id);
  if (!row || !assignable.includes(row.kind)) return bad("This request can't be assigned.");
  const choice = String(form.get("assignee") ?? "");
  if (!choice) {
    if (row.assigned_to) await assign(id, null, user);
    return ok("Nobody is assigned.");
  }
  // Checked again here, so an agent without a checked licence for this place can never be given it.
  const to = (await assigneesFor(row.country, row.region)).find((a) => String(a.id) === choice);
  if (!to) return bad(`Choose someone who can help in ${row.region}.`);
  if (to.id === row.assigned_to) return ok(`Already assigned to ${to.name}.`);
  await assign(id, to, user);
  if (to.id === user.id) return ok("Assigned to you.");
  try {
    await sendNote(to.email, `A request has been assigned to you (${row.reference})`, `${user.name} assigned request ${row.reference} to you. Sign in to see the details and get in touch:`, `${appUrl()}${to.role === "agent" ? "/portal" : "/admin"}/${row.id}`);
    return ok(`Assigned to ${to.name}. We've emailed them.`);
  } catch (error) {
    console.error("Assignment email failed:", (error as Error).message);
    return ok(`Assigned to ${to.name}, but the email to them failed. Let them know yourself.`);
  }
}

export async function addRequestNote(id: number, _: State, form: FormData): Promise<State> {
  const user = await requireUser("requests");
  const note = String(form.get("activity") ?? "").trim().slice(0, 3000);
  if (!note || !(await request(id))) return bad("Write a note first.");
  await addNote(id, note, user);
  return ok("Added.");
}

/* ---------- People ---------- */

/** The admin gets the link too, so they can pass it on themselves when email isn't set up or doesn't arrive. */
async function sendInvite(user: { id: number; email: string; role: Role }, from: string): Promise<State> {
  const link = `${appUrl()}/set-password?token=${await createToken(user.id, "password", 72)}`;
  const area = user.role === "agent" ? "as an agent" : "to the staff area";
  try {
    await sendNote(user.email, "Your Everora Life account", `${from} invited you to Everora Life ${area}. Choose a password to get started:`, link, "The link works for 3 days.");
    return { ...ok(`Invitation sent to ${user.email}. You can also give them this link yourself. It works once, for 3 days.`)!, link };
  } catch (error) {
    console.error("Invitation failed:", (error as Error).message);
    return { ...ok("The account is ready, but the email couldn't be sent. Give them this link yourself. It works once, for 3 days.")!, link };
  }
}

export async function invite(_: State, form: FormData): Promise<State> {
  const admin = await requireUser("people");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
  const role = roles.find((r) => r === form.get("role") && r !== "agent");
  if (!isName(name)) return bad("Enter their name.");
  if (!isEmail(email)) return bad("Enter an email address like name@example.com.");
  if (!role) return bad("Choose what they can do.");
  const id = await createUser({ email, name, role, status: "invited" });
  if (!id) return bad("That email address already has an account.");
  return sendInvite({ id, email, role }, admin.name);
}

/** The admin vouches for this agent, so they are active as soon as they choose a password. */
export async function addAgent(_: State, form: FormData): Promise<State> {
  const admin = await requireUser("people");
  const text = (name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
  const name = text("name", 160).replace(/\s+/g, " ");
  const email = text("email", 254).toLowerCase();
  const phone = text("phone", 40);
  const [country, region] = text("place", 80).split(":");
  const number = text("number", 60);
  if (!isName(name)) return bad("Enter their name.");
  if (!isEmail(email)) return bad("Enter an email address like name@example.com.");
  if (phone && !isPhone(phone)) return bad("Enter a phone number with area code.");
  if (!regions[country]?.includes(region)) return bad("Choose where they're licensed.");
  if (number.length < 3) return bad("Enter their licence number.");
  const id = await createUser({ email, name, phone, role: "agent", status: "invited" });
  if (!id) return bad("That email address already has an account. Look for it in People.");
  await saveLicence(id, country, region, number);
  if (form.get("checked") === "yes") for (const l of await licencesOf(id)) await checkLicence(id, l.id, l.number, true, admin.id);
  return sendInvite({ id, email, role: "agent" }, admin.name);
}

export async function addLicenceFor(userId: number, _: State, form: FormData): Promise<State> {
  await requireUser("licences");
  const user = await person(userId);
  const [country, region] = String(form.get("place") ?? "").split(":");
  const number = String(form.get("number") ?? "").trim().slice(0, 60);
  if (user?.role !== "agent") return bad("Agent not found.");
  if (!regions[country]?.includes(region)) return bad("Choose where they're licensed.");
  if (number.length < 3) return bad("Enter their licence number.");
  await saveLicence(userId, country, region, number);
  updateTag("agents");
  return ok("Added. Mark it as checked once you've looked it up.");
}

export async function resendInvite(id: number): Promise<State> {
  const admin = await requireUser("people");
  const user = await person(id);
  if (user?.status !== "invited") return bad("This person has already joined.");
  return sendInvite(user, admin.name);
}

export async function changeRole(id: number, _: State, form: FormData): Promise<State> {
  const admin = await requireUser("people");
  const role = roles.find((r) => r === form.get("role") && r !== "agent");
  const user = await person(id);
  if (!user || !role || user.role === "agent") return bad("Choose what they can do.");
  // Also means there is always at least one admin left.
  if (user.id === admin.id) return bad("You can't change your own role. Ask another admin.");
  await setRole(id, role);
  await endAllSessions(id);
  return ok("Saved. They'll need to sign in again.");
}

export async function setLicenceChecked(userId: number, licenceId: number, number: string, checked: boolean): Promise<State> {
  const admin = await requireUser("licences");
  return (await checkLicence(userId, licenceId, String(number), Boolean(checked), admin.id)) ? ok(checked ? "Marked as checked." : "Mark removed.") : bad("The licence has changed. Refresh the page and look again.");
}

const decisions: Record<string, { from: UserStatus[]; to: UserStatus }> = {
  approve: { from: ["pending", "rejected"], to: "active" },
  reject: { from: ["pending"], to: "rejected" },
  suspend: { from: ["active", "invited"], to: "suspended" },
  restore: { from: ["suspended"], to: "active" },
};

export async function decidePerson(id: number, choice: string): Promise<State> {
  const admin = await requireUser("people");
  const user = await person(id);
  const decision = Object.hasOwn(decisions, choice) ? decisions[choice] : null;
  if (!user || !decision || !decision.from.includes(user.status)) return bad("Their account has changed. Refresh the page and look again.");
  if (user.id === admin.id) return bad("You can't close your own account. Ask another admin.");
  // Someone suspended before they ever signed in goes back to being invited.
  const to = choice === "restore" && !user.password_hash ? "invited" : decision.to;
  if (to === "active" && user.role === "agent" && !(await licencesOf(id)).some((l) => l.checked_at))
    return bad("Check at least one licence on the regulator's register first.");
  const freed = await decide(id, to, admin);
  if (choice === "approve" || choice === "reject")
    after(() =>
      (choice === "approve"
        ? sendNote(user.email, "Your agent account is approved", "Your Everora Life agent account is ready. Sign in here:", `${appUrl()}/login`)
        : sendNote(user.email, "About your agent account", "We couldn't approve your Everora Life agent account. Contact us if you'd like to know more or think there's a mistake.")
      ).catch((error: Error) => console.error("Decision email failed:", error.message)),
    );
  return ok(freed ? `Done. ${freed} open ${freed === 1 ? "request needs" : "requests need"} a new person.` : "Done.");
}

/* ---------- Agent profiles ---------- */

const mailAgent = (email: string, subject: string, ...lines: string[]) =>
  after(() => sendNote(email, subject, ...lines).catch((error: Error) => console.error("Profile email failed:", error.message)));

export async function approveAgentProfile(id: number, version: string): Promise<State> {
  const admin = await requireUser("people");
  const user = await person(id);
  if (user?.role !== "agent" || !(await approveProfile(id, String(version), admin.id))) return bad("The profile has changed. Refresh the page and look again.");
  mailAgent(user.email, "Your profile is approved", "Clients can now read your profile on the website and ask for you by name.", `${appUrl()}/find-an-agent`);
  return ok("Approved.");
}

export async function returnAgentProfile(id: number, version: string, _: State, form: FormData): Promise<State> {
  await requireUser("people");
  const user = await person(id);
  const why = String(form.get("why") ?? "").trim().slice(0, 500);
  if (!why) return bad("Tell them what to change.");
  if (user?.role !== "agent" || !(await returnProfile(id, String(version), why))) return bad("The profile has changed. Refresh the page and look again.");
  mailAgent(user.email, "Your profile needs a change", why, `Change it here: ${appUrl()}/portal/profile`);
  return ok("Sent back.");
}

export async function saveAgentProfile(id: number, _: State, form: FormData): Promise<State> {
  const admin = await requireUser("people");
  const user = await person(id);
  if (user?.role !== "agent") return bad("Agent not found.");
  const problem = await publishProfile(id, form, admin.id);
  return problem ? bad(problem) : ok("Saved.");
}

export async function removeAgentProfile(id: number): Promise<State> {
  await requireUser("people");
  if ((await person(id))?.role !== "agent") return bad("Agent not found.");
  await removeProfile(id);
  return ok("Taken down.");
}

/* ---------- Website text ---------- */

export async function saveSection(id: string, input: unknown): Promise<State> {
  const user = await requireUser("content");
  const section = findSection(String(id));
  if (!section || (section.permission && !can(user.role, section.permission))) return bad("You can't change this section.");
  const { value, error } = cleanSection(section, input);
  if (error) return bad(error);
  await saveContent(section.id, value, user.id);
  return ok("Saved. The website now shows this.");
}

export async function restoreSection(id: string): Promise<State> {
  const user = await requireUser("content");
  const section = findSection(String(id));
  if (!section || (section.permission && !can(user.role, section.permission))) return bad("You can't change this section.");
  await resetContent(section.id);
  redirect(`/admin/content/${section.id}`);
}
