import "server-only";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { updateTag } from "next/cache";
import { endAllSessions, type User } from "./auth";
import { db } from "./db";
import { passwordMatches } from "./passwords";
import type { Role, UserStatus } from "./roles";

export type Licence = { id: number; user_id: number; country: "CA" | "US"; region: string; number: string; checked_at: Date | null };

const first = <T>(rows: RowDataPacket[]) => (rows[0] as T) ?? null;

export async function findUser(id: number) {
  const [rows] = await db().execute<RowDataPacket[]>("SELECT * FROM users WHERE id = ?", [id]);
  return first<User>(rows);
}
export async function findUserByEmail(email: string) {
  const [rows] = await db().execute<RowDataPacket[]>("SELECT * FROM users WHERE email = ?", [email]);
  return first<User>(rows);
}

/** Returns the new id, or null when the email is already taken. */
export async function createUser(user: { email: string; name: string; phone?: string; role: Role; status: UserStatus; passwordHash?: string }) {
  try {
    const [result] = await db().execute<ResultSetHeader>(
      "INSERT INTO users (email, name, phone, role, status, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())",
      [user.email, user.name, user.phone ?? "", user.role, user.status, user.passwordHash ?? null],
    );
    return result.insertId;
  } catch (error) {
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") return null;
    throw error;
  }
}

/**
 * The first admin signs in with ADMIN_EMAIL and the password from `npm run admin:password`.
 * This stops working as soon as an admin account exists.
 */
export async function firstAdmin(email: string, password: string): Promise<User | null> {
  const { ADMIN_EMAIL, ADMIN_PASSWORD_HASH } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD_HASH || email !== ADMIN_EMAIL.trim().toLowerCase()) return null;
  const [admins] = await db().query<RowDataPacket[]>("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  if (admins.length || !(await passwordMatches(password, ADMIN_PASSWORD_HASH))) return null;
  // Replaces any account someone else opened with this address.
  const taken = await findUserByEmail(email);
  if (taken) {
    await endAllSessions(taken.id);
    await db().execute("DELETE FROM tokens WHERE user_id = ?", [taken.id]);
    await db().execute("DELETE FROM agent_licences WHERE user_id = ?", [taken.id]);
  }
  await db().execute(
    `INSERT INTO users (email, name, role, status, password_hash, created_at, verified_at) VALUES (?, 'Site admin', 'admin', 'active', ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
     ON DUPLICATE KEY UPDATE name = VALUES(name), role = 'admin', status = 'active', password_hash = VALUES(password_hash), verified_at = UTC_TIMESTAMP()`,
    [email, ADMIN_PASSWORD_HASH],
  );
  return findUserByEmail(email);
}

/** The address is proven, so an agent moves on to approval. */
export const markVerified = (id: number) =>
  db().execute("UPDATE users SET verified_at = COALESCE(verified_at, UTC_TIMESTAMP()), status = CASE status WHEN 'unverified' THEN 'pending' WHEN 'invited' THEN 'active' ELSE status END WHERE id = ?", [id]);

export async function setPassword(id: number, passwordHash: string) {
  await db().execute("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, id]);
  await endAllSessions(id);
}
export const setDetails = (id: number, name: string, phone: string) => db().execute("UPDATE users SET name = ?, phone = ? WHERE id = ?", [name, phone, id]);
export const setRole = (id: number, role: Role) => db().execute("UPDATE users SET role = ? WHERE id = ? AND role <> 'agent'", [role, id]);

/** Suspending or rejecting signs the person out and frees their open requests. Returns how many were freed. */
export async function decide(id: number, status: UserStatus, by: User) {
  await db().execute("UPDATE users SET status = ?, decided_at = UTC_TIMESTAMP(), decided_by = ? WHERE id = ?", [status, by.id, id]);
  updateTag("agents");
  if (status === "active") return 0;
  await endAllSessions(id);
  const [open] = await db().execute<RowDataPacket[]>("SELECT id FROM submissions WHERE assigned_to = ? AND status IN ('new', 'in-progress')", [id]);
  for (const { id: request } of open) {
    await db().execute("UPDATE submissions SET assigned_to = NULL, assigned_at = NULL WHERE id = ?", [request]);
    await db().execute("INSERT INTO request_events (submission_id, user_id, who, what, created_at) VALUES (?, ?, ?, 'Unassigned, because the account was closed', UTC_TIMESTAMP())", [request, by.id, by.name]);
  }
  return open.length;
}

export type Person = User & { open: number; unchecked: number; profile: "waiting" | "public" | null };

export async function listPeople(kind: "agents" | "team") {
  const [rows] = await db().query<RowDataPacket[]>(
    `SELECT u.*,
       (SELECT COUNT(*) FROM submissions s WHERE s.assigned_to = u.id AND s.status IN ('new', 'in-progress')) AS open,
       (SELECT COUNT(*) FROM agent_licences l WHERE l.user_id = u.id AND l.checked_at IS NULL) AS unchecked,
       (SELECT CASE WHEN p.draft IS NOT NULL AND p.returned IS NULL THEN 'waiting' WHEN p.live IS NOT NULL THEN 'public' END FROM agent_profiles p WHERE p.user_id = u.id) AS profile
     FROM users u WHERE u.role ${kind === "agents" ? "=" : "<>"} 'agent'
     ORDER BY FIELD(u.status, 'pending', 'active', 'invited', 'unverified', 'suspended', 'rejected'), u.name LIMIT 1000`,
  );
  return rows as Person[];
}

export async function licencesOf(userId: number) {
  const [rows] = await db().execute<RowDataPacket[]>("SELECT * FROM agent_licences WHERE user_id = ? ORDER BY country, region", [userId]);
  return rows as Licence[];
}
/** A changed number has to be checked again. */
export const saveLicence = (userId: number, country: string, region: string, number: string) =>
  db().execute(
    `INSERT INTO agent_licences (user_id, country, region, number) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE checked_at = IF(number = VALUES(number), checked_at, NULL), checked_by = IF(number = VALUES(number), checked_by, NULL), number = VALUES(number)`,
    [userId, country, region, number],
  );
export async function removeLicence(userId: number, id: number) {
  await db().execute("DELETE FROM agent_licences WHERE id = ? AND user_id = ?", [id, userId]);
  updateTag("agents");
}
/** Matches on the number the admin saw, so one changed a moment ago isn't passed by mistake. */
export async function checkLicence(userId: number, id: number, number: string, checked: boolean, by: number) {
  const [result] = await db().execute<ResultSetHeader>(
    `UPDATE agent_licences SET checked_at = ${checked ? "UTC_TIMESTAMP()" : "NULL"}, checked_by = ? WHERE id = ? AND user_id = ? AND number = ?`,
    [checked ? by : null, id, userId, number],
  );
  updateTag("agents");
  return result.affectedRows === 1;
}

export type Assignee = { id: number; name: string; role: Role; email: string };

/** Agents with a checked licence where the person lives, then office staff. */
export async function assigneesFor(country: string, region: string) {
  const [rows] = await db().execute<RowDataPacket[]>(
    `SELECT id, name, role, email FROM users u WHERE status = 'active' AND (role IN ('admin', 'staff')
       OR (role = 'agent' AND EXISTS (SELECT 1 FROM agent_licences l WHERE l.user_id = u.id AND l.country = ? AND l.region = ? AND l.checked_at IS NOT NULL)))
     ORDER BY role <> 'agent', name`,
    [country, region],
  );
  return rows as Assignee[];
}
export async function everyoneAssignable() {
  const [rows] = await db().query<RowDataPacket[]>("SELECT id, name, role, email FROM users WHERE role <> 'editor' AND status IN ('active', 'suspended') ORDER BY name");
  return rows as Assignee[];
}
