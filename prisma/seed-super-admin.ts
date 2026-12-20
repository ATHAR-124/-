import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// tsx does not load .env automatically; keep this dependency-free.
function loadEnvFile() {
  const path = resolve(process.cwd(), ".env");
  if (!existsSync(path)) return;
  const contents = readFileSync(path, "utf8");
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.replace(/^export\s+/, "").match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;
    const value = rawValue.trim().replace(/^(["'])(.*)\1$/, "$2");
    process.env[key] = value;
  }
}

loadEnvFile();

const prisma = new PrismaClient();

const SUPER_ADMIN_INDEX_SQL = readFileSync(
  resolve(process.cwd(), "prisma/sql/super-admin-unique-index.sql"),
  "utf8",
);

async function main() {
  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("SUPER_ADMIN_EMAIL و SUPER_ADMIN_PASSWORD مطلوبان في ملف .env");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("SUPER_ADMIN_EMAIL غير صالح");
  }
  if (password.length < 12) {
    throw new Error("SUPER_ADMIN_PASSWORD يجب أن يكون 12 حرفًا على الأقل");
  }

  // Database-level guarantee: at most one row may ever have role = SUPER_ADMIN.
  await prisma.$executeRawUnsafe(SUPER_ADMIN_INDEX_SQL);

  const existing = await prisma.user.findMany({
    where: { role: "SUPER_ADMIN" },
    select: { id: true, email: true },
  });

  if (existing.length > 1) {
    throw new Error("يوجد أكثر من مدير أعلى في قاعدة البيانات — لا يمكن المتابعة");
  }

  if (existing.length === 1) {
    if (existing[0].email.toLowerCase() !== email) {
      throw new Error("يوجد مدير أعلى بالفعل ببريد مختلف؛ refuses to create a second super admin");
    }
    const hashed = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: existing[0].id },
      data: {
        password: hashed,
        isActive: true,
        mustChangePassword: false,
        tokenVersion: { increment: 1 },
      },
    });
    console.log(`✅ تم تحديث المدير الأعلى الحالي: ${email}`);
    return;
  }

  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) {
    throw new Error("هذا البريد مستخدم بحساب آخر؛ لا يمكن إنشاء مدير أعلى به");
  }

  const hashed = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: {
      email,
      password: hashed,
      name: "المدير الأعلى",
      role: "SUPER_ADMIN",
      isActive: true,
      mustChangePassword: false,
    },
  });

  console.log(`✅ تم إنشاء المدير الأعلى: ${email}`);
}

main()
  .catch((error) => {
    console.error("❌ فشل إنشاء المدير الأعلى:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
