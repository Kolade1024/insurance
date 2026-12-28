import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

const COOKIE = "everora_admin";
const HOURS = 8;

/** Changing either value signs everyone out. */
function key() {
  const { SESSION_SECRET, ADMIN_PASSWORD_HASH } = process.env;
  if (!SESSION_SECRET || SESSION_SECRET.length < 32 || !ADMIN_PASSWORD_HASH)
    throw new Error("Set SESSION_SECRET (32+ characters) and ADMIN_PASSWORD_HASH. Run: npm run admin:password");
  return SESSION_SECRET + ADMIN_PASSWORD_HASH;
}
const sign = (expires: string) => createHmac("sha256", key()).update(expires).digest();

export function passwordMatches(password: string) {
  key();
  const [salt, hash] = process.env.ADMIN_PASSWORD_HASH!.split(":");
  const expected = Buffer.from(hash ?? "", "hex");
  if (expected.length !== 64) throw new Error("ADMIN_PASSWORD_HASH is not valid. Run: npm run admin:password");
  return timingSafeEqual(scryptSync(password, Buffer.from(salt, "hex"), 64), expected);
}

export async function startSession() {
  const expires = String(Date.now() + HOURS * 3_600_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires).toString("hex")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function signedIn() {
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expires || !signature || !/^[0-9a-f]{64}$/.test(signature)) return false;
  // Links prerender the admin pages. The expiry must be checked against the real request.
  await connection();
  return timingSafeEqual(Buffer.from(signature, "hex"), sign(expires)) && Number(expires) > Date.now();
}

/** Every admin page, action and download calls this itself. */
export async function requireAdmin() {
  if (!(await signedIn())) redirect("/admin/login");
}
