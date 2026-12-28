import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import type { RowDataPacket } from "mysql2/promise";
import { db } from "./db";

const limits = {
  form: { max: 8, minutes: 60 },
  login: { max: 6, minutes: 15 },
};

async function visitor() {
  // The last address is the one our own web server added. Earlier ones can be made up by the visitor.
  const address = (await headers()).get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
  return createHmac("sha256", process.env.SESSION_SECRET ?? "").update(address).digest("hex");
}

/** Counts this attempt and says whether the visitor has now gone over the limit. */
export async function overLimit(scope: keyof typeof limits) {
  const { max, minutes } = limits[scope];
  const who = await visitor();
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
