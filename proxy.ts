import { NextResponse, type NextRequest } from "next/server";
import { products } from "./app/products";
import { isLive } from "./lib/site";

export function proxy(request: NextRequest) {
  // A page can't change its status once it starts sending, so unknown products are answered here.
  const slug = /^\/insurance\/([^/]+)\/?$/.exec(request.nextUrl.pathname)?.[1];
  const unknown = slug && !products.some((p) => p.slug === slug);
  const response = unknown ? NextResponse.rewrite(new URL("/not-found", request.url), { status: 404 }) : NextResponse.next();
  if (!isLive) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = { matcher: "/((?!_next/static).*)" };
