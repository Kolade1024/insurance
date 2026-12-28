import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { db } from "./db";
import { can, homeOf, type Permission, type Role, type UserStatus } from "./roles";

const COOKIE = "everora_session";
const HOURS = 8;
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const secret = () => randomBytes(32).toString("hex");

export type User = {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: Role;
  status: UserStatus;
  password_hash: string | null;
  created_at: Date;
  verified_at: Date | null;
  decided_at: Date | null;
  last_login_at: Date | null;
};

export async function startSession(userId: number) {
  const id = secret();
  await db().query("DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP()");
  await db().execute(`INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ${HOURS} HOUR)`, [hash(id), userId]);
  await db().execute("UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?", [userId]);
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  const id = (await cookies()).get(COOKIE)?.value;
  if (id) await db().execute("DELETE FROM sessions WHERE id = ?", [hash(id)]);
  (await cookies()).delete(COOKIE);
}

export const endAllSessions = (userId: number) => db().execute("DELETE FROM sessions WHERE user_id = ?", [userId]);

/** Reads the account fresh on each request, so suspending someone takes effect at once. */
export const currentUser = cache(async (): Promise<User | null> => {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id || !/^[0-9a-f]{64}$/.test(id)) return null;
  // Links prerender these pages. The session must be checked against the real request.
  await connection();
  const [rows] = await db().execute<RowDataPacket[]>(
    "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires_at > UTC_TIMESTAMP() AND u.status = 'active'",
    [hash(id)],
  );
  return (rows[0] as User) ?? null;
});

/** Every private page and action calls this itself. */
export async function requireUser(permission?: Permission): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (permission && !can(user.role, permission)) redirect(homeOf(user.role));
  return user;
}

/** For downloads, which answer with a status code instead of a redirect. */
export async function allowed(permission: Permission) {
  const user = await currentUser();
  return Boolean(user && can(user.role, permission));
}

type Purpose = "confirm" | "password";

/** Makes the secret part of an emailed link. An older link for the same purpose stops working. */
export async function createToken(userId: number, purpose: Purpose, hours: number) {
  const token = secret();
  await db().execute("DELETE FROM tokens WHERE (user_id = ? AND purpose = ?) OR expires_at < UTC_TIMESTAMP()", [userId, purpose]);
  await db().execute("INSERT INTO tokens (id, user_id, purpose, expires_at) VALUES (?, ?, ?, UTC_TIMESTAMP() + INTERVAL ? HOUR)", [hash(token), userId, purpose, String(hours)]);
  return token;
}

/** Returns whose link it is, without using it up. */
export async function readToken(token: string, purpose: Purpose): Promise<User | null> {
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const [rows] = await db().execute<RowDataPacket[]>(
    "SELECT u.* FROM tokens t JOIN users u ON u.id = t.user_id WHERE t.id = ? AND t.purpose = ? AND t.expires_at > UTC_TIMESTAMP()",
    [hash(token), purpose],
  );
  return (rows[0] as User) ?? null;
}

/** Works once: only the call that deletes the row gets true. */
export async function spendToken(token: string) {
  const [result] = await db().execute<ResultSetHeader>("DELETE FROM tokens WHERE id = ?", [hash(token)]);
  return result.affectedRows === 1;
}
