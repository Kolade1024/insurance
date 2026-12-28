import type { MetadataRoute } from "next";
import { isLive, siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!isLive) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/portal", "/account", "/login", "/register", "/set-password", "/confirm-email", "/forgot-password"] }, sitemap: `${siteUrl}/sitemap.xml` };
}
