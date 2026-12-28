"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { endSession, passwordMatches, requireAdmin, startSession } from "@/lib/auth";
import { statuses } from "@/lib/forms";
import { clearLimit, overLimit } from "@/lib/limits";
import { find, sendEmails, update } from "@/lib/submissions";

export type State = { message: string; ok: boolean } | null;

export async function signIn(_: State, form: FormData): Promise<State> {
  try {
    if (await overLimit("login")) return { ok: false, message: "Too many attempts. Try again in 15 minutes." };
    if (!passwordMatches(String(form.get("password") ?? "").slice(0, 200))) return { ok: false, message: "That password isn't right." };
    await clearLimit("login");
    await startSession();
  } catch (error) {
    console.error("Sign-in failed:", (error as Error).message);
    return { ok: false, message: "Sign-in isn't available. Check the server settings." };
  }
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

export async function updateSubmission(id: number, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const status = statuses.find((s) => s === form.get("status"));
  if (!status || !Number.isInteger(id)) return { ok: false, message: "Choose a status." };
  await update(id, status, String(form.get("note") ?? "").trim().slice(0, 5000));
  refresh();
  return { ok: true, message: "Saved." };
}

export async function resendEmails(id: number): Promise<State> {
  await requireAdmin();
  const row = Number.isInteger(id) ? await find(id) : null;
  if (!row) return { ok: false, message: "Request not found." };
  await sendEmails(row, { confirmed: Boolean(row.confirmed_at), notified: Boolean(row.notified_at) });
  const now = await find(id);
  refresh();
  return now?.confirmed_at && now.notified_at
    ? { ok: true, message: "Emails sent." }
    : { ok: false, message: "Some emails still failed. Check the email settings on the server." };
}
