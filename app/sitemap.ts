import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { nav } from "./content";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = nav.flatMap((g) => g.items.map((i) => i.href)).filter((href) => !href.includes("#"));
  return ["/", ...pages, "/quote", "/privacy", "/terms"].map((path) => ({ url: new URL(path, siteUrl).href }));
}
