import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import type { RowDataPacket } from "mysql2/promise";
import { db } from "./db";

const limits = {
  form: { max: 8, minutes: 60 },
  login: { max: 6, minutes: 15 },
  account: { max: 20, minutes: 15 },
  register: { max: 5, minutes: 60 },
  mail: { max: 3, minutes: 60 },
};

const scramble = (value: string) => createHmac("sha256", process.env.SESSION_SECRET ?? "").update(value).digest("hex");

async function visitor() {
  // The last address is the one our own web server added. Earlier ones can be made up by the visitor.
  const address = (await headers()).get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
  return scramble(address);
}

/** Counts this attempt and says whether the visitor, or the email address given, has now gone over the limit. */
export async function overLimit(scope: keyof typeof limits, email?: string) {
  const { max, minutes } = limits[scope];
  const who = email ? scramble(email) : await visitor();
  await db().query("DELETE FROM rate_hits WHERE at < UTC_TIMESTAMP() - INTERVAL 1 DAY");
  await db().execute("INSERT INTO rate_hits (scope, who, at) VALUES (?, ?, UTC_TIMESTAMP())", [scope, who]);
  const [rows] = await db().execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS hits FROM rate_hits WHERE scope = ? AND who = ? AND at > UTC_TIMESTAMP() - INTERVAL ${minutes} MINUTE`,
    [scope, who],
  );
  return Number(rows[0].hits) > max;
}

export async function clearLimit(scope: keyof typeof limits) {
  await db().execute("DELETE FROM rate_hits WHERE scope = ? AND who = ?", [scope, await visitor()]);
}
