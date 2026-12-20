# الإدارة Admin Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a secure, login-only Arabic RTL admin portal under `/admin` with a single DB-enforced `super_admin`, super-admin-created `admin` accounts, forced first-login password change, CSRF protection, login lockout, and server-side authorization everywhere.

**Architecture:** Extend the existing Next.js 15 / Prisma SQLite / NextAuth v4 stack rather than adding frameworks. A `(portal)` route group hosts all protected pages behind a shared server guard and RTL shell; `/admin/login` stays outside it. A bootstrap script is the only path to create `SUPER_ADMIN`; a SQLite partial unique index enforces singularity at the database level. Sessions carry a `tokenVersion` checked against the DB on every request so disable/reset invalidates them immediately.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript strict, Tailwind 3.4, Prisma 6 + SQLite, NextAuth v4 Credentials/JWT, bcryptjs, zod, node:crypto. No new dependencies.

**Spec:** user request in conversation (2026-12-20).

## Global Constraints

- Arabic RTL UI; section name displayed as "الإدارة"; reuse brand/sand/ink design tokens.
- No public sign-up for the portal, ever; no link to `/admin` in public UI.
- No API/UI endpoint can create or promote `SUPER_ADMIN`.
- Credentials come only from `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD`; never hardcode or log them.
- Every admin page and API route enforces authorization on the server.
- All state-changing requests validate a CSRF token.

## Review Focus

- Second super admin attempt (bootstrap with a different email) must fail at both app and DB level.
- Disabled/demoted admin with a still-valid JWT must be denied on the next request.
- Admin (non-super) requesting `/admin/admins` or admin-management actions must be denied server-side.
- `mustChangePassword` user must not reach any portal page except `/admin/account`.
- Login lockout must not leak whether an email exists and must never log plaintext passwords.

---

### Task 1: Schema, DB-level singleton constraint, and bootstrap

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/seed-super-admin.ts`
- Modify: `prisma/seed.ts`
- Modify: `package.json`
- Modify: `.env.example`

- [ ] Add `SUPER_ADMIN` to `Role`; add `lastLoginAt DateTime?`, `mustChangePassword Boolean @default(false)`, `tokenVersion Int @default(0)` to `User`; add `LoginAttempt { key @unique, failures Int, lockedUntil DateTime?, updatedAt }`.
- [ ] Bootstrap creates `CREATE UNIQUE INDEX IF NOT EXISTS User_super_admin_unique ON User(role) WHERE role = 'SUPER_ADMIN'` via `$executeRawUnsafe`.
- [ ] Bootstrap reads env (with a small `.env` loader), validates presence and password length >= 12, hashes with bcrypt 12, is idempotent for the same email, refuses a different super admin.
- [ ] Add scripts `admin:bootstrap`; add env vars to `.env.example`; remove hardcoded ADMIN from seed.
- [ ] Verify with `db push`, bootstrap twice, and a second-email bootstrap that must fail.

### Task 2: Auth hardening, guards, rate limit, CSRF

**Files:**
- Modify: `lib/auth-options.ts`, `types/next-auth.d.ts`
- Create: `lib/admin-auth.ts`, `lib/login-guard.ts`, `lib/csrf.ts`, `app/api/csrf/route.ts`, `components/ui/CsrfField.tsx`

- [ ] `authorize` normalizes email, checks lockout, checks `isActive`, records failures, updates `lastLoginAt`, returns `tokenVersion`.
- [ ] Session maxAge 8h, explicit cookie options (httpOnly, sameSite lax, secure in prod), secret required in prod.
- [ ] `requireAdmin()` / `requireSuperAdmin()` / `getAdminApiSession()` re-read the DB and compare `tokenVersion`.
- [ ] `validateCsrf(formData)` uses constant-time comparison against `athar-csrf` cookie.
- [ ] Verify tsc.

### Task 3: Portal shell, login, dashboard

**Files:**
- Create: `components/admin/AdminShell.tsx`, `components/admin/LogoutButton.tsx`, `app/admin/login/page.tsx`, `app/admin/(portal)/layout.tsx`
- Move: existing `app/admin/page.tsx` and subpages into `app/admin/(portal)/`
- Modify: `components/ui/GlobalBrandBar.tsx`

- [ ] Protected layout calls `requireAdmin()`, redirects to `/admin/login` when unauthenticated, `/` for regular users, and `/admin/account` when `mustChangePassword`.
- [ ] `/admin/login` has only email/password; after sign-in checks session role client-side and signs out regular users.
- [ ] Shell shows RTL sidebar with "الإدارة" and links; super-only admins link.
- [ ] Dashboard overview cards preserved from existing counts.
- [ ] Verify routes and redirects.

### Task 4: Admin management + account pages

**Files:**
- Create: `app/admin/(portal)/admins/page.tsx`, `app/admin/(portal)/admins/actions.ts`, `app/admin/(portal)/admins/AdminManagement.tsx`, `app/admin/account/page.tsx`, `app/admin/account/actions.ts`, `app/admin/account/AccountForm.tsx`

- [ ] Admins page server-guards super only; lists admins with status/created/last login and read-only super admin.
- [ ] Create admin with system-generated one-time temporary password, `mustChangePassword=true`.
- [ ] Disable/enable, reset password (one-time display), remove — never target `SUPER_ADMIN` or self.
- [ ] Account page changes own password, clears `mustChangePassword`, bumps `tokenVersion`, redirects to login.
- [ ] Verify with role-based HTTP checks.

### Task 5: Harden existing admin actions/API and full verification

**Files:**
- Modify: moved admin subpages, `app/api/admin/stats/route.ts`

- [ ] All existing admin server actions use `requireAdmin()` (allow ADMIN + SUPER_ADMIN) and CSRF validation.
- [ ] Stats API uses `getAdminApiSession()`.
- [ ] Run `tsc --noEmit`, `next build`, and smoke-test all four pages plus admin-management flow.
