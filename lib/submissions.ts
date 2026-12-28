import "server-only";
import { randomInt } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { User } from "./auth";
import { db } from "./db";
import { kinds, prefixes, statuses, statusLabels, type Clean, type Kind, type Status } from "./forms";
import type { CvType } from "./cv-type";
import { sendConfirmation, sendNotification, type MailJob } from "./mail";
import { isLive } from "./site";

export type Submission = MailJob & {
  status: Status;
  phone: string;
  answers: Record<string, unknown>;
  cv_file: string | null;
  cv_name: string | null;
  cv_type: CvType | null;
  staff_note: string | null;
  is_test: number;
  created_at: Date;
  updated_at: Date;
  confirmed_at: Date | null;
  notified_at: Date | null;
  assigned_to: number | null;
  assigned_at: Date | null;
  assignee: string | null;
};

export type Event = { id: number; who: string; what: string; note: string | null; created_at: Date };

// No 0, O, 1, I or L: these get read out over the phone.
const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const newReference = (kind: Kind) =>
  `${prefixes[kind]}-${Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join("")}`;

export async function findByKey(submissionKey: string): Promise<string | null> {
  const [rows] = await db().execute<RowDataPacket[]>("SELECT reference FROM submissions WHERE submission_key = ?", [submissionKey]);
  return rows[0]?.reference ?? null;
}

/** Saves once per submission key. A repeat gets the first one's reference and `job: null`. */
export async function save(
  kind: Kind,
  submissionKey: string,
  clean: Clean,
  cv: { file: string; name: string; type: CvType } | null,
): Promise<{ reference: string; job: MailJob | null }> {
  for (let attempt = 0; ; attempt++) {
    const reference = newReference(kind);
    try {
      const [result] = await db().execute<ResultSetHeader>(
        `INSERT INTO submissions
           (reference, submission_key, kind, name, email, phone, country, region, answers, cv_file, cv_name, cv_type, is_test, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
        [reference, submissionKey, kind, clean.name, clean.email, clean.phone, clean.country, clean.region, JSON.stringify(clean.answers), cv?.file ?? null, cv?.name ?? null, cv?.type ?? null, isLive ? 0 : 1],
      );
      const { name, email, country, region } = clean;
      return { reference, job: { id: result.insertId, reference, kind, name, email, country, region } };
    } catch (error) {
      if ((error as { code?: string }).code !== "ER_DUP_ENTRY") throw error;
      const existing = await findByKey(submissionKey);
      if (existing) return { reference: existing, job: null };
      if (attempt > 4) throw error;
    }
  }
}

/** Each email is recorded on its own, so a failed one can be sent again from the admin page. */
export async function sendEmails(job: MailJob, already: { confirmed?: boolean; notified?: boolean } = {}) {
  const run = async (send: (job: MailJob) => Promise<void>, column: "confirmed_at" | "notified_at") => {
    try {
      await send(job);
      await db().execute(`UPDATE submissions SET ${column} = UTC_TIMESTAMP() WHERE id = ?`, [job.id]);
    } catch (error) {
      console.error(`Email failed for ${job.reference} (${column}):`, (error as Error).message);
    }
  };
  await Promise.all([
    already.confirmed ? null : run(sendConfirmation, "confirmed_at"),
    already.notified ? null : run(sendNotification, "notified_at"),
  ]);
}

export type Filters = { kind?: Kind; status?: Status; q?: string; from?: string; to?: string; owner?: string };

export function readFilters(params: Record<string, string | string[] | undefined>): Filters {
  const one = (name: string) => (typeof params[name] === "string" ? params[name].trim() : "");
  const day = (name: string) => (/^\d{4}-\d{2}-\d{2}$/.test(one(name)) && !Number.isNaN(Date.parse(one(name))) ? one(name) : undefined);
  return {
    kind: kinds.find((k) => k === one("kind")),
    status: statuses.find((s) => s === one("status")),
    q: one("q").slice(0, 100) || undefined,
    from: day("from"),
    to: day("to"),
    owner: /^(none|\d{1,9})$/.test(one("owner")) ? one("owner") : undefined,
  };
}

function where({ kind, status, q, from, to, owner }: Filters) {
  const parts: string[] = [];
  const values: string[] = [];
  const add = (sql: string, ...v: string[]) => {
    parts.push(sql);
    values.push(...v);
  };
  if (kind) add("kind = ?", kind);
  if (status) add("status = ?", status);
  if (from) add("created_at >= ?", from);
  if (to) add("created_at < ? + INTERVAL 1 DAY", to);
  if (owner === "none") add("assigned_to IS NULL");
  else if (owner) add("assigned_to = ?", owner);
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    add("(reference LIKE ? OR name LIKE ? OR email LIKE ? OR phone LIKE ?)", like, like, like, like);
  }
  return { sql: parts.length ? `WHERE ${parts.join(" AND ")}` : "", values };
}

const parse = (row: RowDataPacket) => ({ ...row, answers: JSON.parse(row.answers) }) as Submission;

export const PAGE_SIZE = 25;

const columns = "submissions.*, (SELECT name FROM users WHERE users.id = submissions.assigned_to) AS assignee";

export async function list(filters: Filters, page: number) {
  const { sql, values } = where(filters);
  const offset = (page - 1) * PAGE_SIZE;
  const [[count], [rows]] = await Promise.all([
    db().execute<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM submissions ${sql}`, values),
    db().execute<RowDataPacket[]>(`SELECT ${columns} FROM submissions ${sql} ORDER BY created_at DESC, id DESC LIMIT ${PAGE_SIZE} OFFSET ${offset}`, values),
  ]);
  return { total: Number(count[0].total), rows: rows.map(parse) };
}

export async function all(filters: Filters) {
  const { sql, values } = where(filters);
  const [rows] = await db().execute<RowDataPacket[]>(`SELECT ${columns} FROM submissions ${sql} ORDER BY created_at DESC, id DESC LIMIT 20000`, values);
  return rows.map(parse);
}

export async function find(id: number) {
  const [rows] = await db().execute<RowDataPacket[]>(`SELECT ${columns} FROM submissions WHERE id = ?`, [id]);
  return rows[0] ? parse(rows[0]) : null;
}

const record = (id: number, by: User, what: string, note: string | null = null) =>
  db().execute("INSERT INTO request_events (submission_id, user_id, who, what, note, created_at) VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP())", [id, by.id, by.name, what, note]);

export async function eventsOf(id: number) {
  const [rows] = await db().execute<RowDataPacket[]>("SELECT id, who, what, note, created_at FROM request_events WHERE submission_id = ? ORDER BY id DESC LIMIT 200", [id]);
  return rows as Event[];
}

export async function update(row: Submission, status: Status, note: string, by: User) {
  await db().execute("UPDATE submissions SET status = ?, staff_note = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?", [status, note || null, row.id]);
  if (status !== row.status) await record(row.id, by, `Status changed to ${statusLabels[status].toLowerCase()}`);
}

/** These are the requests an agent can help with. Job applications and agent interest stay with staff. */
export const assignable: readonly Kind[] = ["quote", "contact", "agent-request"];

export async function assign(id: number, to: { id: number; name: string } | null, by: User) {
  await db().execute(`UPDATE submissions SET assigned_to = ?, assigned_at = ${to ? "UTC_TIMESTAMP()" : "NULL"}, updated_at = UTC_TIMESTAMP() WHERE id = ?`, [to?.id ?? null, id]);
  await record(id, by, to ? `Assigned to ${to.name}` : "Unassigned");
}

export const addNote = (id: number, note: string, by: User) => record(id, by, "Note", note);

/** An agent sees only what is assigned to them now. */
export async function forAgent(agentId: number) {
  const [rows] = await db().execute<RowDataPacket[]>(
    `SELECT ${columns} FROM submissions WHERE assigned_to = ? AND status <> 'spam' ORDER BY FIELD(status, 'new', 'in-progress', 'done'), assigned_at DESC LIMIT 500`,
    [agentId],
  );
  return rows.map(parse);
}
export async function findForAgent(id: number, agentId: number) {
  const row = await find(id);
  return row && row.assigned_to === agentId && row.status !== "spam" ? row : null;
}
export async function updateAsAgent(row: Submission, status: Status, by: User) {
  if (status === row.status) return;
  const [result] = await db().execute<ResultSetHeader>("UPDATE submissions SET status = ?, updated_at = UTC_TIMESTAMP() WHERE id = ? AND assigned_to = ?", [status, row.id, by.id]);
  if (result.affectedRows) await record(row.id, by, `Status changed to ${statusLabels[status].toLowerCase()}`);
}
