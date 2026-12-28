import Link from "next/link";
import type { User } from "@/lib/auth";
import { answerText, forms, statusLabels, type Status } from "@/lib/forms";
import { can, userStatusLabels, type UserStatus } from "@/lib/roles";
import { isLive } from "@/lib/site";
import type { Event, Submission } from "@/lib/submissions";
import { signOut } from "../(account)/actions";
import { Mark } from "../logo";

export const when = (date: Date) => `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;

export const Badge = ({ status }: { status: Status }) => (
  <span className="badge" data-status={status}>
    {statusLabels[status]}
  </span>
);
export const UserBadge = ({ status }: { status: UserStatus }) => (
  <span className="badge" data-status={status}>
    {userStatusLabels[status]}
  </span>
);

export function AdminBar({ user, current }: { user: User; current: string }) {
  const links = [
    can(user.role, "requests") && { href: "/admin", label: "Requests" },
    can(user.role, "people") && { href: "/admin/people", label: "People" },
    can(user.role, "content") && { href: "/admin/content", label: "Website text" },
    can(user.role, "portal") && { href: "/portal", label: "My requests" },
    can(user.role, "portal") && { href: "/portal/licences", label: "My licences" },
    can(user.role, "portal") && { href: "/portal/profile", label: "My profile" },
  ].filter((l) => l !== false);
  return (
    <header className="admin-bar">
      <Mark />
      <nav aria-label="Main">
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={l.href === current ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>
      {!isLive && <span className="badge">Test site</span>}
      <div>
        <Link href="/account">{user.name}</Link>
        <form action={signOut}>
          <button className="btn btn-line">Sign out</button>
        </form>
      </div>
    </header>
  );
}

/** Where an agent's licence is looked up. */
export const Registers = () => (
  <>
    Look it up on the regulator&apos;s register: <a href="https://www.ccir-ccrra.org/">Canada</a> or <a href="https://content.naic.org/state-insurance-departments">United States</a>.
  </>
);

/** What the person sent. The CV link shows only where the page passes one. */
export function Details({ request: r, cvHref }: { request: Submission; cvHref?: string }) {
  return (
    <dl>
      <dt>Name</dt>
      <dd>{r.name}</dd>
      <dt>Email</dt>
      <dd>
        <a href={`mailto:${r.email}`}>{r.email}</a>
      </dd>
      <dt>Phone</dt>
      <dd>{r.phone ? <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>{r.phone}</a> : "Not given"}</dd>
      <dt>Where</dt>
      <dd>
        {r.region}, {r.country === "CA" ? "Canada" : "United States"}
      </dd>
      {forms[r.kind].about
        .filter((f) => f.type !== "file")
        .map((f) => (
          <div key={f.name}>
            <dt>{f.label}</dt>
            <dd>{answerText(r.kind, f.name, r.answers[f.name]) || "Not given"}</dd>
          </div>
        ))}
      {cvHref && r.cv_file && (
        <>
          <dt>CV</dt>
          <dd>
            <a href={cvHref} download>
              {r.cv_name}
            </a>
            <small>Sent by a stranger. Scan it for viruses before opening.</small>
          </dd>
        </>
      )}
      <dt>Received</dt>
      <dd>
        {when(r.created_at)}
        {r.is_test ? " (test)" : ""}
      </dd>
    </dl>
  );
}

export function History({ events }: { events: Event[] }) {
  if (!events.length) return <p>Nothing yet.</p>;
  return (
    <ol className="history">
      {events.map((e) => (
        <li key={e.id}>
          {e.note ? <p>{e.note}</p> : <p>{e.what}</p>}
          <small>
            {e.who}, {when(e.created_at)}
          </small>
        </li>
      ))}
    </ol>
  );
}
