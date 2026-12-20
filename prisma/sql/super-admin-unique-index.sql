-- Database-level guarantee: at most one row may ever have role = 'SUPER_ADMIN'.
-- Kept as idempotent SQL because this project uses `prisma db push` (no migrations).
CREATE UNIQUE INDEX IF NOT EXISTS "User_super_admin_unique"
  ON "User"("role")
  WHERE "role" = 'SUPER_ADMIN';
