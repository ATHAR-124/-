"use server";

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { validateCsrf } from "@/lib/csrf";
import { prisma } from "@/lib/prisma";

const TYPES = ["TECHNICAL", "PAYMENT", "COURSE", "OTHER"] as const;
const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export async function createTicket(formData: FormData) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");
  if (!(await validateCsrf(formData))) redirect("/support?error=invalid");

  const type = String(formData.get("type") || "");
  const description = String(formData.get("description") || "").trim();
  if (!TYPES.includes(type as (typeof TYPES)[number])) redirect("/support?error=type");
  if (description.length < 10 || description.length > 4000) redirect("/support?error=description");

  let screenshot: string | null = null;
  const file = formData.get("screenshot");
  if (file instanceof File && file.size > 0) {
    const extension = ALLOWED_IMAGE_TYPES[file.type];
    if (!extension) redirect("/support?error=image-type");
    if (file.size > MAX_SCREENSHOT_BYTES) redirect("/support?error=image-size");

    const dir = join(process.cwd(), "public", "uploads", "support");
    await mkdir(dir, { recursive: true });
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${extension}`;
    await writeFile(join(dir, filename), Buffer.from(await file.arrayBuffer()));
    screenshot = `/uploads/support/${filename}`;
  }

  await prisma.supportTicket.create({
    data: {
      userId: session.user.id,
      type: type as (typeof TYPES)[number],
      description,
      screenshot,
    },
  });

  redirect("/support?sent=1");
}
