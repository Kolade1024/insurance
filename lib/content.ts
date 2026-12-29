import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { nav, type NavGroup } from "../app/content";
import { mergeContent, sections, type SiteContent, type Value } from "./content-fields";
import { db } from "./db";
import type { LiveOptions } from "./forms";

export async function savedContent(): Promise<Record<string, Value>> {
  const [rows] = await db().query<RowDataPacket[]>("SELECT section, value FROM content");
  return Object.fromEntries(rows.map((r) => [r.section, JSON.parse(r.value)]));
}

const globalContent = globalThis as typeof globalThis & { everoraContent?: Record<string, Value> };

/**
 * Text for the public pages. Saving in the staff area refreshes it at once.
 * Builds never read a database, so a new upload starts from the wording in the code. The short
 * expiry makes the first visitor after an upload get the saved text instead.
 */
export async function getContent(): Promise<SiteContent> {
  "use cache";
  cacheTag("content");
  cacheLife({ stale: 300, revalidate: 60, expire: 300 });
  if (process.env.NEXT_PHASE === "phase-production-build") return mergeContent({});
  try {
    globalContent.everoraContent = await savedContent();
  } catch (error) {
    // Pages keep working from the last good copy while the database is away.
    console.error("Website text could not be read:", (error as Error).message);
  }
  return mergeContent(globalContent.everoraContent ?? {});
}

export async function saveContent(section: string, value: Value, by: number) {
  await db().execute(
    `INSERT INTO content (section, value, updated_at, updated_by) VALUES (?, ?, UTC_TIMESTAMP(), ?)
     ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = VALUES(updated_at), updated_by = VALUES(updated_by)`,
    [section, JSON.stringify(value), by],
  );
  updateTag("content");
}

export async function resetContent(section: string) {
  await db().execute("DELETE FROM content WHERE section = ?", [section]);
  updateTag("content");
}

export const findSection = (id: string) => sections.find((s) => s.id === id);

export function menuFor(content: SiteContent): NavGroup[] {
  const shown = new Set(content.products.map((p) => `/insurance/${p.slug}`));
  if (content.licences.length) shown.add("/licences");
  return nav.map((g) => ({ ...g, items: g.items.filter((i) => !/^\/(insurance\/|licences)/.test(i.href) || shown.has(i.href)) }));
}

/** Form options that follow what staff have entered. */
export function liveOptions(content: SiteContent): LiveOptions {
  const option = (value: string, label = value) => ({ value, label });
  return {
    products: [...content.products.map((p) => option(p.slug, p.name)), option("not-sure", "Not sure yet")],
    role: [...content.careers.roles.map((r) => option(r.title)), option("General application")],
  };
}
