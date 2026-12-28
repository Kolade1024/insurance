import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false }, alternates: { canonical: null } };

export default function Layout({ children }: LayoutProps<"/admin">) {
  return <div className="admin">{children}</div>;
}
