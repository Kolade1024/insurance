import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { kindLabels, kinds, statuses, statusLabels } from "@/lib/forms";
import { list, PAGE_SIZE, readFilters } from "@/lib/submissions";
import { everyoneAssignable } from "@/lib/users";
import { DatePicker, Select } from "../pickers";
import { AdminBar, Badge, when } from "./parts";

export default function Page({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="admin-wait">Loading requests</p>}>
      <Requests searchParams={searchParams} />
    </Suspense>
  );
}

async function Requests({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const user = await requireUser("requests");
  const params = await searchParams;
  const filters = readFilters(params);
  const page = Math.max(1, Math.min(10_000, Math.trunc(Number(params.page)) || 1));
  const [{ rows, total }, people] = await Promise.all([list(filters, page), everyoneAssignable()]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const query = new URLSearchParams(Object.entries(filters).filter((e): e is [string, string] => Boolean(e[1])));
  const pageLink = (n: number) => `/admin?${new URLSearchParams([...query, ["page", String(n)]])}`;

  return (
    <>
      <AdminBar user={user} current="/admin" />
      <main className="admin-main">
        <h1>Requests</h1>
        {/* A plain page load, so the boxes always match the address. */}
        <form className="admin-filters" action="/admin" key={query.toString()}>
          <div className="field">
            <label htmlFor="q">Search</label>
            <input id="q" name="q" type="search" placeholder="Name, email, phone or reference" defaultValue={filters.q} />
          </div>
          <div className="field">
            <label htmlFor="kind">Form</label>
            <Select id="kind" name="kind" defaultValue={filters.kind} options={[{ value: "", label: "All forms" }, ...kinds.map((k) => ({ value: k, label: kindLabels[k] }))]} />
          </div>
          <div className="field">
            <label htmlFor="status">Status</label>
            <Select id="status" name="status" defaultValue={filters.status} options={[{ value: "", label: "Any status" }, ...statuses.map((s) => ({ value: s, label: statusLabels[s] }))]} />
          </div>
          <div className="field">
            <label htmlFor="owner">Assigned to</label>
            <Select
              id="owner"
              name="owner"
              defaultValue={filters.owner}
              options={[{ value: "", label: "Anyone" }, { value: "none", label: "Nobody yet" }, ...people.map((p) => ({ value: String(p.id), label: p.name }))]}
            />
          </div>
          <div className="field">
            <label htmlFor="from">From</label>
            <DatePicker id="from" name="from" defaultValue={filters.from} empty="Any date" />
          </div>
          <div className="field">
            <label htmlFor="to">To</label>
            <DatePicker id="to" name="to" defaultValue={filters.to} empty="Any date" />
          </div>
          <button className="btn btn-ink">Filter</button>
        </form>

        <div className="admin-count">
          <p>
            {total} {total === 1 ? "request" : "requests"}
            {query.size > 0 && (
              <>
                {" "}
                <Link href="/admin">Clear filters</Link>
              </>
            )}
          </p>
          <a className="btn btn-outline" href={`/admin/export?${query}`} download>
            Export to CSV
          </a>
        </div>

        {rows.length === 0 ? (
          <p className="admin-card">{query.size ? "Nothing matches these filters." : "No requests yet."}</p>
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Requests">
            <table>
              <thead>
                <tr>
                  <th scope="col">Reference</th>
                  <th scope="col">Name</th>
                  <th scope="col">Form</th>
                  <th scope="col">Where</th>
                  <th scope="col">Assigned to</th>
                  <th scope="col">Received</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">
                      <Link href={`/admin/${r.id}`}>{r.reference}</Link>
                    </th>
                    <td>
                      {r.name}
                      <small>{r.email}</small>
                    </td>
                    <td>{kindLabels[r.kind]}</td>
                    <td>
                      {r.region}, {r.country}
                    </td>
                    <td>{r.assignee ?? "Nobody yet"}</td>
                    <td>{when(r.created_at)}</td>
                    <td>
                      <Badge status={r.status} />
                      {!(r.confirmed_at && r.notified_at) && <small>Email not sent</small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <nav className="admin-pages" aria-label="Pages">
            {page > 1 && <Link href={pageLink(page - 1)}>Newer</Link>}
            <span>
              Page {page} of {pages}
            </span>
            {page < pages && <Link href={pageLink(page + 1)}>Older</Link>}
          </nav>
        )}
      </main>
    </>
  );
}
