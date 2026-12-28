import type { Metadata, Viewport } from "next";
import { Inter, Marcellus } from "next/font/google";
import { isLive, siteUrl } from "@/lib/site";
import { brand } from "./content";
import "./globals.css";
import "./pages.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const marcellus = Marcellus({ variable: "--font-marcellus", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${brand.name} | Life and health insurance in Canada and the US`,
    template: `%s | ${brand.name}`,
  },
  description: brand.description,
  alternates: { canonical: "./" },
  openGraph: { siteName: brand.name, type: "website", locale: "en_CA" },
  robots: isLive ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#14100b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${marcellus.variable}`}>
      <body>{children}</body>
    </html>
  );
}
