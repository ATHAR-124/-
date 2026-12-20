import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAdminApiSession } from "@/lib/admin-auth";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPortalLayout({ children }: { children: ReactNode }) {
  const admin = await getAdminApiSession();
  if (!admin) redirect("/admin/login");

  // The password-change redirect is enforced per page (requireAdmin) so that
  // /admin/account itself stays reachable when a temporary password is in use.
  return <AdminShell admin={admin}>{children}</AdminShell>;
}
