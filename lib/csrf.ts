import { cookies } from "next/headers";
import { timingSafeEqual } from "node:crypto";

export const CSRF_COOKIE = "athar-csrf";

export async function validateCsrfToken(token: string): Promise<boolean> {
  const cookie = (await cookies()).get(CSRF_COOKIE)?.value || "";
  if (!token || !cookie) return false;

  const submitted = Buffer.from(token);
  const expected = Buffer.from(cookie);
  return submitted.length === expected.length && timingSafeEqual(submitted, expected);
}

export async function validateCsrf(formData: FormData): Promise<boolean> {
  return validateCsrfToken(String(formData.get("csrfToken") || ""));
}
