import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { getContent, menuFor } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = menuFor(await getContent()).flatMap((g) => g.items.map((i) => i.href)).filter((href) => !href.includes("#"));
  return ["/", ...pages, "/quote", "/privacy", "/terms"].map((path) => ({ url: new URL(path, siteUrl).href }));
}
