import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { brand } from "./content";
import "./globals.css";
import "./pages.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: `${brand.name} | Home, auto, boat and life insurance`,
    template: `%s | ${brand.name}`,
  },
  description: brand.description,
};

export const viewport: Viewport = { themeColor: "#14100b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
