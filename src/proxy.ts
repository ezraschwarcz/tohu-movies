import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/** Next.js 16 proxy (the `middleware` convention renamed). Refreshes the
 *  Supabase session on every matched request so server components see a
 *  current session. It never redirects or blocks; route protection lives
 *  in the pages themselves (the admin page returns 404 for non-admins).
 *
 *  A visitor with no Supabase cookie has no session to refresh, so the
 *  request passes straight through. Search engines, uptime monitors and
 *  signed-out visitors never carry one, and skipping the Supabase call
 *  for them keeps the site inside Vercel's free server-time allowance. */
export async function proxy(request: NextRequest) {
  const hasSession = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));
  if (!hasSession) {
    return NextResponse.next();
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    // All paths except static files, image optimization, the favicon,
    // share-card images, the uptime check, and the files crawlers read.
    "/((?!_next/static|_next/image|favicon.ico|api/health|robots.txt|sitemap.xml|llms.txt|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
