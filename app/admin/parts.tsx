import Link from "next/link";
import { isLive } from "@/lib/site";
import { statusLabels, type Status } from "@/lib/forms";
import { Mark } from "../logo";
import { signOut } from "./actions";

export const when = (date: Date) => `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;

export const Badge = ({ status }: { status: Status }) => (
  <span className="badge" data-status={status}>
    {statusLabels[status]}
  </span>
);

export function AdminBar() {
  return (
    <header className="admin-bar">
      <Link href="/admin">
        <Mark /> Everora Life requests
      </Link>
      {!isLive && <span className="badge">Private preview</span>}
      <form action={signOut}>
        <button className="btn btn-line">Sign out</button>
      </form>
    </header>
  );
}
