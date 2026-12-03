import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, validSession } from "@/lib/auth";

// Every page and API needs a signed-in user, except the sign in itself.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = validSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (pathname === "/login") return signedIn ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  if (pathname === "/api/login" || signedIn) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
