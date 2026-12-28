import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isLive } from "./lib/site";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Until the site is built with SITE_MODE=live, every page needs the preview password. */
export function proxy(request: NextRequest) {
  if (isLive) return NextResponse.next();

  const password = process.env.PREVIEW_PASSWORD;
  if (!password && process.env.NODE_ENV === "production")
    return new NextResponse("This preview is locked. Set PREVIEW_PASSWORD to open it.", { status: 503 });

  if (password) {
    const [scheme, encoded] = (request.headers.get("authorization") ?? "").split(" ");
    const given = scheme === "Basic" ? Buffer.from(encoded ?? "", "base64").toString() : "";
    // The user name is ignored; only the password matters.
    if (!timingSafeEqual(digest(given.slice(given.indexOf(":") + 1)), digest(password)))
      return new NextResponse("Private preview", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Everora Life preview", charset="UTF-8"', "X-Robots-Tag": "noindex, nofollow" },
      });
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = { matcher: "/((?!_next/static).*)" };
