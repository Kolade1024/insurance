"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { createToken, endAllSessions, requireUser } from "@/lib/auth";
import { findSection, resetContent, saveContent } from "@/lib/content";
import { cleanSection } from "@/lib/content-fields";
import { isEmail, isName, statuses } from "@/lib/forms";
import { appUrl, sendNote } from "@/lib/mail";
import { can, roles, type UserStatus } from "@/lib/roles";
import { addNote, assign, assignable, find, sendEmails, update } from "@/lib/submissions";
import { assigneesFor, checkLicence, createUser, decide, findUser, licencesOf, setRole } from "@/lib/users";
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

async function sendInvite(user: { id: number; email: string; name: string }, from: string) {
  const token = await createToken(user.id, "password", 72);
  await sendNote(user.email, "Your Everora Life account", `${from} invited you to the Everora Life staff area. Choose a password to get started:`, `${appUrl()}/set-password?token=${token}`, "The link works for 3 days.");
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
  try {
    await sendInvite({ id, email, name }, admin.name);
    return ok(`Invitation sent to ${email}.`);
  } catch (error) {
    console.error("Invitation failed:", (error as Error).message);
    return ok("Account created, but the email failed. Open their page to send it again.");
  }
}

export async function resendInvite(id: number): Promise<State> {
  const admin = await requireUser("people");
  const user = await person(id);
  if (user?.status !== "invited") return bad("This person has already joined.");
  try {
    await sendInvite(user, admin.name);
    return ok("Invitation sent.");
  } catch (error) {
    console.error("Invitation failed:", (error as Error).message);
    return bad("The email failed. Check the email settings on the server.");
  }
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
