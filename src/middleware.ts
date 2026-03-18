import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const timestamp = new Date().toISOString();

  // Log matched request
  console.log(`[Middleware] ${timestamp} — ${pathname}`);

  // Check for user_session cookie
  const session = request.cookies.get("user_session");

  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.searchParams.set("error", "session_required");
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/expenses/:path*", "/add/:path*", "/budget/:path*"],
};
