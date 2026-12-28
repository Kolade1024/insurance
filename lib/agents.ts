import "server-only";
import { createHash } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { db } from "./db";
import { cleanProfile, isJpeg, PHOTO_MAX_BYTES, type Profile, type PublicAgent } from "./profiles";
import { removeUpload, saveUpload } from "./uploads";

export type ProfileState = {
  draft: Profile | null;
  /** Identifies this exact draft, so an admin can only approve what they saw. */
  version: string;
  sentAt: Date | null;
  /** Why the office sent the draft back. */
  returned: string | null;
  live: Profile | null;
  liveAt: Date | null;
};

const versionOf = (draft: string) => createHash("sha256").update(draft).digest("hex");

export async function profileOf(userId: number): Promise<ProfileState> {
  const [rows] = await db().execute<RowDataPacket[]>("SELECT * FROM agent_profiles WHERE user_id = ?", [userId]);
  const r = rows[0];
  return {
    draft: r?.draft ? JSON.parse(r.draft) : null,
    version: r?.draft ? versionOf(r.draft) : "",
    sentAt: r?.sent_at ?? null,
    returned: r?.returned ?? null,
    live: r?.live ? JSON.parse(r.live) : null,
    liveAt: r?.live_at ?? null,
  };
}

const photosIn = (state: ProfileState) => [state.draft?.photo, state.live?.photo].filter((p) => p != null);

/** Deletes photos that neither copy uses any more. */
async function tidy(userId: number, before: ProfileState) {
  const kept = photosIn(await profileOf(userId));
  await Promise.all(photosIn(before).filter((p) => !kept.includes(p)).map(removeUpload));
  updateTag("agents");
}

/** Reads the profile form. The photo is saved only when everything else is right. */
async function readForm(form: FormData, before: ProfileState): Promise<{ profile: Profile } | { error: string }> {
  const { profile, error } = cleanProfile(form);
  if (error) return { error };
  if (form.get("agree") !== "yes") return { error: "Tick the box to confirm this can be shown on the website." };
  const file = form.get("photo");
  if (file instanceof File && file.size) {
    if (file.size > PHOTO_MAX_BYTES) return { error: "This photo is too large. Choose another one." };
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isJpeg(bytes)) return { error: "This photo can't be used. Choose another one." };
    return { profile: { ...profile, photo: await saveUpload(bytes) } };
  }
  const current = (before.draft ?? before.live)?.photo ?? null;
  return { profile: { ...profile, photo: form.get("keepPhoto") === "yes" ? current : null } };
}

/** From the agent. The approved copy stays on the website until an admin approves this one. Returns what's wrong, if anything. */
export async function sendProfile(userId: number, form: FormData): Promise<string | null> {
  const before = await profileOf(userId);
  const read = await readForm(form, before);
  if ("error" in read) return read.error;
  await db().execute(
    `INSERT INTO agent_profiles (user_id, draft, sent_at) VALUES (?, ?, UTC_TIMESTAMP())
     ON DUPLICATE KEY UPDATE draft = VALUES(draft), sent_at = VALUES(sent_at), returned = NULL`,
    [userId, JSON.stringify(read.profile)],
  );
  await tidy(userId, before);
  return null;
}

/** From an admin, so it needs no further approval. */
export async function publishProfile(userId: number, form: FormData, by: number): Promise<string | null> {
  const before = await profileOf(userId);
  const read = await readForm(form, before);
  if ("error" in read) return read.error;
  await db().execute(
    `INSERT INTO agent_profiles (user_id, live, live_at, live_by) VALUES (?, ?, UTC_TIMESTAMP(), ?)
     ON DUPLICATE KEY UPDATE live = VALUES(live), live_at = VALUES(live_at), live_by = VALUES(live_by), draft = NULL, sent_at = NULL, returned = NULL`,
    [userId, JSON.stringify(read.profile), by],
  );
  await tidy(userId, before);
  return null;
}

export async function approveProfile(userId: number, version: string, by: number) {
  const before = await profileOf(userId);
  const [result] = await db().execute<ResultSetHeader>(
    "UPDATE agent_profiles SET live = draft, live_at = UTC_TIMESTAMP(), live_by = ?, draft = NULL, sent_at = NULL, returned = NULL WHERE user_id = ? AND SHA2(draft, 256) = ?",
    [by, userId, version],
  );
  await tidy(userId, before);
  return result.affectedRows === 1;
}

export async function returnProfile(userId: number, version: string, why: string) {
  const [result] = await db().execute<ResultSetHeader>("UPDATE agent_profiles SET returned = ? WHERE user_id = ? AND SHA2(draft, 256) = ?", [why, userId, version]);
  return result.affectedRows === 1;
}

/** Takes the profile off the website and deletes it with its photos. */
export async function removeProfile(userId: number) {
  const before = await profileOf(userId);
  await db().execute("DELETE FROM agent_profiles WHERE user_id = ?", [userId]);
  await tidy(userId, before);
}

const globalAgents = globalThis as typeof globalThis & { everoraAgents?: PublicAgent[] };

/** Agents clients can see: approved profile, active account and a checked licence. Works like getContent(). */
export async function publicAgents(): Promise<PublicAgent[]> {
  "use cache";
  cacheTag("agents");
  cacheLife({ stale: 300, revalidate: 60, expire: 300 });
  if (process.env.NEXT_PHASE === "phase-production-build") return [];
  try {
    const [rows] = await db().query<RowDataPacket[]>(
      `SELECT u.id, p.live, l.country, l.region FROM agent_profiles p
         JOIN users u ON u.id = p.user_id AND u.role = 'agent' AND u.status = 'active'
         JOIN agent_licences l ON l.user_id = u.id AND l.checked_at IS NOT NULL
       WHERE p.live IS NOT NULL ORDER BY l.country, l.region`,
    );
    const agents = new Map<number, PublicAgent>();
    for (const { id, live, country, region } of rows) {
      if (!agents.has(id)) agents.set(id, { ...(JSON.parse(live) as Profile), id, places: [] });
      agents.get(id)!.places.push({ country, region });
    }
    globalAgents.everoraAgents = [...agents.values()].sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error("Agents could not be read:", (error as Error).message);
  }
  return globalAgents.everoraAgents ?? [];
}

/** Whose photo this is, for people allowed to see it before it is public. */
export async function photoOwner(photo: string) {
  const [rows] = await db().execute<RowDataPacket[]>("SELECT user_id FROM agent_profiles WHERE JSON_VALUE(draft, '$.photo') = ? OR JSON_VALUE(live, '$.photo') = ?", [photo, photo]);
  return (rows[0]?.user_id as number) ?? null;
}
