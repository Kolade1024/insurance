import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "../logo";
import "../admin/admin.css";

export const metadata: Metadata = { title: "Account", robots: { index: false, follow: false }, alternates: { canonical: null } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="admin admin-center">
      <Link href="/" aria-label="Everora Life, home page">
        <Mark />
      </Link>
      {children}
    </main>
  );
}
