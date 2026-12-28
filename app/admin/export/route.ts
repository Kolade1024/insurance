import type { NextRequest } from "next/server";
import { allowed } from "@/lib/auth";
import { answerText, forms, kindLabels, kinds, statusLabels } from "@/lib/forms";
import { all, readFilters } from "@/lib/submissions";

/** Text starting with these characters would run as a formula in Excel, so it gets a leading apostrophe. */
const cell = (value: unknown) => {
  const text = String(value ?? "");
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

export async function GET(request: NextRequest) {
  if (!(await allowed("requests"))) return new Response("Sign in first", { status: 401 });
  const filters = readFilters(Object.fromEntries(request.nextUrl.searchParams));
  const rows = await all(filters);

  const fields = new Map<string, string>();
  for (const kind of filters.kind ? [filters.kind] : kinds)
    for (const f of forms[kind].about) if (f.type !== "file" && !fields.has(f.name)) fields.set(f.name, f.label);

  const lines = [
    ["Reference", "Form", "Status", "Received (UTC)", "Name", "Email", "Phone", "Country", "Province or state", ...fields.values(), "CV file", "Assigned to", "Staff note", "Test"],
    ...rows.map((r) => [
      r.reference, kindLabels[r.kind], statusLabels[r.status], r.created_at.toISOString().slice(0, 19).replace("T", " "),
      r.name, r.email, r.phone, r.country, r.region,
      ...[...fields.keys()].map((name) => answerText(r.kind, name, r.answers[name])),
      r.cv_name, r.assignee, r.staff_note, r.is_test ? "Yes" : "No",
    ]),
  ];
  // The first character tells Excel the file is UTF-8.
  return new Response("\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="everora-requests-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
