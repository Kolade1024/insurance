import type { Metadata } from "next";
import "../admin/admin.css";

export const metadata: Metadata = { title: "Agent area", robots: { index: false, follow: false }, alternates: { canonical: null } };

export default function Layout({ children }: LayoutProps<"/portal">) {
  return <div className="admin">{children}</div>;
}
