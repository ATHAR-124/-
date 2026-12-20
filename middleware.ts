import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

const sessionSecret =
  process.env.SESSION_SECRET ||
  (process.env.NODE_ENV === "production" ? "" : "athar-dev-secret-change-me");
const sessionCookieName =
  process.env.NODE_ENV === "production" ? "__Secure-athar.session-token" : "athar.session-token";

export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: sessionSecret,
    cookieName: sessionCookieName,
  });

  if (!token?.mustChangePassword) return NextResponse.next();

  const path = request.nextUrl.pathname;
  const allowed = path === "/admin/login" || path === "/admin/account";
  if (allowed) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/admin/account";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*"],
};
