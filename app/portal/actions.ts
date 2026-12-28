"use server";

import { refresh, updateTag } from "next/cache";
import { removeProfile, sendProfile } from "@/lib/agents";
import { requireUser } from "@/lib/auth";
import { regions } from "@/lib/forms";
import { agentInbox, appUrl, sendNote } from "@/lib/mail";
import { addNote, findForAgent, updateAsAgent } from "@/lib/submissions";
import { licencesOf, removeLicence, saveLicence } from "@/lib/users";
import type { State } from "../action-form";

const ok = (message: string): State => {
  refresh();
  return { ok: true, message };
};
const bad = (message: string): State => ({ ok: false, message });

export async function updateMine(id: number, _: State, form: FormData): Promise<State> {
  const user = await requireUser("portal");
  const row = Number.isInteger(id) ? await findForAgent(id, user.id) : null;
  if (!row) return bad("This request is no longer assigned to you.");
  const status = (["new", "in-progress", "done"] as const).find((s) => s === form.get("status"));
  const note = String(form.get("note") ?? "").trim().slice(0, 3000);
  if (!status) return bad("Choose a status.");
  await updateAsAgent(row, status, user);
  if (note) await addNote(id, note, user);
  return ok("Saved.");
}

export async function addLicence(_: State, form: FormData): Promise<State> {
  const user = await requireUser("portal");
  const [country, region] = String(form.get("place") ?? "").split(":");
  const number = String(form.get("number") ?? "").trim().slice(0, 60);
  if (!regions[country]?.includes(region)) return bad("Choose where you're licensed.");
  if (number.length < 3) return bad("Enter your licence number.");
  const before = (await licencesOf(user.id)).find((l) => l.country === country && l.region === region);
  if (before?.number === number) return bad("You've already added this licence.");
  await saveLicence(user.id, country, region, number);
  // A changed number is unchecked again, so that place comes off their public profile.
  updateTag("agents");
  const inbox = agentInbox();
  if (inbox)
    await sendNote(inbox, "An agent's licence needs checking", `${user.name} added a licence for ${region}.`, `Check it: ${appUrl()}/admin/people/${user.id}`).catch((error: Error) => console.error("Licence email failed:", error.message));
  return ok("Added. We'll check it before we send you requests from there.");
}

export async function dropLicence(id: number): Promise<State> {
  const user = await requireUser("portal");
  if (Number.isInteger(id)) await removeLicence(user.id, id);
  return ok("Removed.");
}

export async function saveMyProfile(_: State, form: FormData): Promise<State> {
  const user = await requireUser("portal");
  const problem = await sendProfile(user.id, form);
  if (problem) return bad(problem);
  const inbox = agentInbox();
  if (inbox)
    await sendNote(inbox, "An agent's profile needs checking", `${user.name} sent a profile for the website.`, `Check it: ${appUrl()}/admin/people/${user.id}`).catch((error: Error) => console.error("Profile email failed:", error.message));
  return ok("Sent. We'll check it before it goes on the website.");
}

export async function takeDownMyProfile(): Promise<State> {
  const user = await requireUser("portal");
  await removeProfile(user.id);
  return ok("Your profile is no longer on the website.");
}
