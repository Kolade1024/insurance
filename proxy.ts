import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { products } from "./app/products";
import { isLive } from "./lib/site";

const digest = (value: string) => createHash("sha256").update(value).digest();

const lockedPage = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex">
<title>Everora Life private preview</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;background:#14100b;color:#f6f0e3;font:18px/1.6 system-ui,sans-serif}main{max-width:460px}h1{margin:0 0 12px;font:400 34px/1.2 Georgia,serif}p{margin:0 0 14px}a{display:inline-block;margin-top:10px;padding:13px 26px;border-radius:99px;background:#d2a24c;color:#14100b;font-weight:600;text-decoration:none}</style>
<main><h1>This is a private preview</h1><p>The Everora Life website isn't open to the public yet. You need the password you were given.</p><p>Choose the button below. In the box that appears, type any user name and that password.</p><a href="">Enter the password</a></main></html>`;

/** A page can't change its status once it starts sending, so unknown products are answered here. */
function next(request: NextRequest) {
  const slug = /^\/insurance\/([^/]+)\/?$/.exec(request.nextUrl.pathname)?.[1];
  if (slug && !products.some((p) => p.slug === slug)) return NextResponse.rewrite(new URL("/not-found", request.url), { status: 404 });
  return NextResponse.next();
}

/** Until the site is built with SITE_MODE=live, every page needs the preview password. */
export function proxy(request: NextRequest) {
  if (isLive) return next(request);

  const password = process.env.PREVIEW_PASSWORD;
  if (!password && process.env.NODE_ENV === "production")
    return new NextResponse("This preview is locked. Set PREVIEW_PASSWORD to open it.", { status: 503 });

  if (password) {
    const [scheme, encoded] = (request.headers.get("authorization") ?? "").split(" ");
    const given = scheme === "Basic" ? Buffer.from(encoded ?? "", "base64").toString() : "";
    // The user name is ignored; only the password matters.
    if (!timingSafeEqual(digest(given.slice(given.indexOf(":") + 1)), digest(password)))
      // Shown when someone closes the sign-in box.
      return new NextResponse(lockedPage, {
        status: 401,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "WWW-Authenticate": 'Basic realm="Everora Life preview", charset="UTF-8"', "X-Robots-Tag": "noindex, nofollow" },
      });
  }

  const response = next(request);
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = { matcher: "/((?!_next/static).*)" };
