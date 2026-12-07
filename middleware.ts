import { NextResponse, type NextRequest } from "next/server";

/**
 * Private preview gate. While SITE_MODE is "preview" (the default) and PREVIEW_PASSWORD is set,
 * every page asks for a username and password (HTTP Basic auth) before anything is served.
 * On the live site (SITE_MODE=live) the gate is off.
 */
export function middleware(req: NextRequest) {
  const preview = (process.env.SITE_MODE || "preview") !== "live";
  const password = process.env.PREVIEW_PASSWORD;
  if (!preview || !password) return NextResponse.next();
  const user = process.env.PREVIEW_USER || "udfn";
  const header = req.headers.get("authorization") || "";
  if (header.startsWith("Basic ")) {
    try {
      const [u, ...rest] = atob(header.slice(6)).split(":");
      if (u === user && rest.join(":") === password) return NextResponse.next();
    } catch { /* malformed header: ask again */ }
  }
  return new NextResponse("UDFN Basketball private preview. Please sign in.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="UDFN preview", charset="UTF-8"', "Cache-Control": "no-store" },
  });
}

// Pages are gated. Static files (/_next, /images, /media) are not: the image optimiser fetches them
// internally without the visitor's credentials, and the same files are already in the public repository.
export const config = { matcher: ["/((?!_next/|images/|media/).*)"] };
