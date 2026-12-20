import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { CSRF_COOKIE } from "@/lib/csrf";

export async function GET() {
  // Reuse the existing token so a page with several forms never overwrites
  // the cookie expected by an earlier form.
  const existing = (await cookies()).get(CSRF_COOKIE)?.value;
  const token = existing && /^[a-f0-9]{64}$/.test(existing)
    ? existing
    : randomBytes(32).toString("hex");

  const response = NextResponse.json({ token });
  response.cookies.set(CSRF_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60,
  });
  return response;
}
