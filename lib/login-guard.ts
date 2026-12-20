import { prisma } from "./prisma";

const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;

function keyFor(email: string, ip: string) {
  return `${email.toLowerCase()}|${ip}`;
}

function firstHeaderValue(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.split(",")[0]?.trim() || undefined;
}

/**
 * Never trust X-Forwarded-For from an arbitrary client. Only read proxy
 * headers when the deployment explicitly marks the app as behind a trusted
 * proxy; otherwise every request shares one bucket per email, which is stricter
 * and cannot be bypassed by spoofing a header.
 */
export function clientIp(headers?: Record<string, string | string[] | undefined>): string {
  if (process.env.TRUST_PROXY !== "true") return "local";
  return (
    firstHeaderValue(headers?.["x-real-ip"]) ||
    firstHeaderValue(headers?.["x-forwarded-for"]) ||
    "unknown"
  );
}

export async function assertLoginAllowed(email: string, ip: string): Promise<void> {
  const record = await prisma.loginAttempt.findUnique({ where: { key: keyFor(email, ip) } });
  if (record?.lockedUntil && record.lockedUntil.getTime() > Date.now()) {
    // Deliberately generic: never reveal whether the account exists.
    throw new Error("too-many-attempts");
  }
}

export async function recordLoginFailure(email: string, ip: string): Promise<void> {
  const key = keyFor(email, ip);
  const now = new Date();
  const record = await prisma.loginAttempt.findUnique({ where: { key } });

  if (record?.lockedUntil && record.lockedUntil <= now) {
    await prisma.loginAttempt.deleteMany({ where: { key, lockedUntil: { lte: now } } });
  }

  // Atomic increment avoids losing failures when several requests race.
  const updated = await prisma.loginAttempt.upsert({
    where: { key },
    update: { failures: { increment: 1 } },
    create: { key, failures: 1 },
  });

  if (updated.failures >= MAX_FAILURES && !updated.lockedUntil) {
    await prisma.loginAttempt.updateMany({
      where: { key, lockedUntil: null },
      data: { lockedUntil: new Date(Date.now() + LOCK_MS) },
    });
  }
}

export async function clearLoginFailures(email: string, ip: string): Promise<void> {
  await prisma.loginAttempt.deleteMany({ where: { key: keyFor(email, ip) } });
}
