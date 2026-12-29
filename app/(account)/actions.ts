"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { createToken, endSession, readToken, requireUser, spendToken, startSession } from "@/lib/auth";
import { isEmail, isName, isPhone, regions } from "@/lib/forms";
import { clearLimit, overLimit } from "@/lib/limits";
import { agentInbox, appUrl, mailReady, sendNote } from "@/lib/mail";
import { hashPassword, passwordMatches, passwordProblem } from "@/lib/passwords";
import { homeOf } from "@/lib/roles";
import { createUser, findUserByEmail, firstAdmin, markVerified, saveLicence, setDetails, setPassword } from "@/lib/users";
import type { State } from "../action-form";

const text = (form: FormData, name: string, max = 200) => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
};
/** Passwords keep their spaces. */
const secret = (form: FormData, name: string) => String(form.get(name) ?? "");
const bad = (message: string): State => ({ ok: false, message });
const unavailable = (error: unknown): State => {
  console.error("Account request failed:", (error as Error).message);
  return bad("That didn't work. Please try again in a moment.");
};

/** Emails go out after the reply, so a slow mail server doesn't hold the page up or reveal who has an account. */
const mailLater = (send: () => Promise<void>) =>
  after(async () => {
    try {
      await send();
    } catch (error) {
      console.error("Account email failed:", (error as Error).message);
    }
  });

async function sendConfirmLink(user: { id: number; email: string }) {
  const token = await createToken(user.id, "confirm", 48);
  await sendNote(user.email, "Confirm your email address", "Thank you for creating an Everora Life agent account. Confirm your email address here:", `${appUrl()}/confirm-email?token=${token}`, "The link works for 48 hours. If you didn't create an account, you can ignore this email.");
}

export async function signIn(_: State, form: FormData): Promise<State> {
  const email = text(form, "email", 254).toLowerCase();
  let next: string;
  try {
    if (!isEmail(email)) return bad("Enter your email address and password.");
    if ((await overLimit("login")) || (await overLimit("account", email))) return bad("Too many attempts. Try again in 15 minutes.");
    const password = secret(form, "password");
    const found = await findUserByEmail(email);
    const matches = await passwordMatches(password, found?.password_hash);
    const user = matches ? found : await firstAdmin(email, password);
    if (!user) return bad("That email or password isn't right.");
    if (user.status === "unverified") {
      if (!(await overLimit("mail", email))) mailLater(() => sendConfirmLink(user));
      return bad("Confirm your email address first. We've sent you a new link.");
    }
    if (user.status === "pending") return bad("Your account is waiting for approval. We'll email you when it's ready.");
    if (user.status !== "active") return bad("This account isn't active. Contact us if you think that's a mistake.");
    await clearLimit("login");
    await startSession(user.id);
    next = homeOf(user.role);
  } catch (error) {
    return unavailable(error);
  }
  redirect(next);
}

export async function signOut() {
  await endSession();
  redirect("/login");
}

export async function register(_: State, form: FormData): Promise<State> {
  try {
    // Both of these depend on an emailed link.
    if (!mailReady()) return bad("Online sign-up isn't open yet. Send us a message from the contact page and we'll add you.");
    const email = text(form, "email", 254).toLowerCase();
    const name = text(form, "name", 160).replace(/\s+/g, " ");
    const phone = text(form, "phone", 40);
    const [country, region] = text(form, "place").split(":");
    const number = text(form, "number", 60);
    const password = secret(form, "password");
    if (!isName(name)) return bad("Enter your name without links or symbols.");
    if (!isEmail(email)) return bad("Enter an email address like name@example.com.");
    if (!isPhone(phone)) return bad("Enter a phone number with area code.");
    if (!regions[country]?.includes(region)) return bad("Choose where you're licensed.");
    if (number.length < 3) return bad("Enter your licence number.");
    const problem = passwordProblem(password, email);
    if (problem) return bad(problem);
    if (form.get("agree") !== "yes") return bad("Tick the box so we can check your licence and contact you.");
    if (form.get("company_site")) return bad("That didn't work. Please try again in a moment.");
    if (await overLimit("register")) return bad("Too many attempts. Try again in an hour.");

    const passwordHash = await hashPassword(password);
    const id = await createUser({ email, name, phone, role: "agent", status: "unverified", passwordHash });
    if (id) {
      await saveLicence(id, country, region, number);
      mailLater(() => sendConfirmLink({ id, email }));
    } else if (!(await overLimit("mail", email))) {
      mailLater(() => sendNote(email, "You already have an account", "Someone tried to create an Everora Life account with this email address, but you already have one.", `Sign in: ${appUrl()}/login`, `Forgotten your password? ${appUrl()}/forgot-password`, "If this wasn't you, you can ignore this email."));
    }
    // The same answer either way, so this form can't be used to find out who has an account.
    return { ok: true, message: "Check your email. We've sent a link to confirm your address." };
  } catch (error) {
    return unavailable(error);
  }
}

export async function confirmEmail(token: string): Promise<State> {
  try {
    const user = await readToken(String(token), "confirm");
    if (!user || !(await spendToken(token))) return bad("This link has expired or was already used. Sign in to get a new one.");
    await markVerified(user.id);
    const inbox = agentInbox();
    if (user.status === "unverified" && inbox)
      mailLater(() => sendNote(inbox, "New agent waiting for approval", `${user.name} created an agent account and confirmed their email.`, `Check their licence and decide: ${appUrl()}/admin/people/${user.id}`));
    return { ok: true, message: "Thank you, your email is confirmed. We'll check your licence and email you when your account is ready." };
  } catch (error) {
    return unavailable(error);
  }
}

export async function forgotPassword(_: State, form: FormData): Promise<State> {
  try {
    const email = text(form, "email", 254).toLowerCase();
    if (!isEmail(email)) return bad("Enter an email address like name@example.com.");
    if (!mailReady()) return bad("We can't send emails yet. Ask an admin for help.");
    if (await overLimit("register")) return bad("Too many attempts. Try again in an hour.");
    const user = await findUserByEmail(email);
    if (user && !["rejected", "suspended"].includes(user.status) && !(await overLimit("mail", email)))
      mailLater(async () => {
        const token = await createToken(user.id, "password", 1);
        await sendNote(user.email, "Choose a new password", "Choose a new password for your Everora Life account here:", `${appUrl()}/set-password?token=${token}`, "The link works for one hour. If you didn't ask for this, you can ignore this email.");
      });
    return { ok: true, message: "If that address has an account, we've sent a link to choose a new password." };
  } catch (error) {
    return unavailable(error);
  }
}

export async function choosePassword(token: string, _: State, form: FormData): Promise<State> {
  try {
    const user = await readToken(String(token), "password");
    if (!user) return bad("This link has expired or was already used. Ask for a new one.");
    const password = secret(form, "password");
    const problem = passwordProblem(password, user.email);
    if (problem) return bad(problem);
    if (password !== secret(form, "again")) return bad("The two passwords don't match.");
    const hash = await hashPassword(password);
    if (!(await spendToken(token))) return bad("This link has expired or was already used. Ask for a new one.");
    await setPassword(user.id, hash);
    // Opening the emailed link also proves the address.
    await markVerified(user.id);
    return { ok: true, message: ["unverified", "pending"].includes(user.status) ? "Password saved. We'll email you when your account is approved." : "Password saved. You can sign in now." };
  } catch (error) {
    return unavailable(error);
  }
}

export async function saveAccount(_: State, form: FormData): Promise<State> {
  const user = await requireUser();
  const name = text(form, "name", 160).replace(/\s+/g, " ");
  const phone = text(form, "phone", 40);
  if (!isName(name)) return bad("Enter your name without links or symbols.");
  if (phone && !isPhone(phone)) return bad("Enter a phone number with area code.");
  await setDetails(user.id, name, phone);
  return { ok: true, message: "Saved." };
}

export async function changePassword(_: State, form: FormData): Promise<State> {
  const user = await requireUser();
  if (await overLimit("account", user.email)) return bad("Too many attempts. Try again in 15 minutes.");
  if (!(await passwordMatches(secret(form, "current"), user.password_hash))) return bad("Your current password isn't right.");
  const password = secret(form, "password");
  const problem = passwordProblem(password, user.email);
  if (problem) return bad(problem);
  if (password !== secret(form, "again")) return bad("The two passwords don't match.");
  await setPassword(user.id, await hashPassword(password));
  await startSession(user.id);
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}
