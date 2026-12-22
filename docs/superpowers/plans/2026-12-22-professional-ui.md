# Professional UI Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify the visual language of the platform, admin portal and PWA, and fix practical UX gaps, without changing identity or business logic.

**Architecture:** Add a small set of surface/typography tokens as Tailwind component classes, two shared primitives (`Badge`, `EmptyState`), extend the shared icon set, then apply them page by page. Admin gets real mobile navigation with shared icons.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript strict, Tailwind 3.4.

**Spec:** `docs/superpowers/specs/2026-12-22-professional-ui-design.md`

## Global Constraints

- Keep the dark + gold identity (#07090d surfaces, brand gold) and the existing logo.
- No new dependencies.
- Do not change business logic, Prisma schema, payments flow or admin security.
- Arabic RTL copy stays; no new copy beyond labels for the new admin nav (which reuses existing labels).
- `tsc --noEmit`, `node --test "tests/**/*.test.ts"` and `next build` must pass.

## Review Focus

1. Install prompt must never appear on `/admin`, `/login` or `/register`, including sub-paths, but must still appear on `/` and `/courses`.
2. Admin mobile navigation must expose every section the desktop sidebar shows (role-dependent), with the active section highlighted.
3. Shared `Badge` tones must stay readable on the dark surfaces (semantic colors only, no raw hex in pages).
4. Pages must keep working without JavaScript-dependent styling regressions: the nav and forms are still usable at small widths.
5. Replacing ad-hoc card classes must not remove padding or borders from interactive elements (buttons inside cards keep their hit area).

---

### Task 1: Surface and typography tokens

**Files:**
- Modify: `app/global.css`
- Modify: `tailwind.config.ts` (only if a token is missing)

**Interfaces:**
- Produces CSS utility classes: `.surface`, `.surface-muted`, `.surface-raised`, `.section-title`, `.muted-text`.

- [ ] **Step 1:** Add to `@layer components` in `app/global.css`:

```css
.surface {
  border-radius: 1.25rem;
  border: 1px solid rgba(255, 255, 255, 0.07);
  background-image: linear-gradient(180deg, rgba(22, 26, 34, 0.85), rgba(12, 15, 20, 0.9));
  box-shadow: 0 20px 40px -24px rgba(0, 0, 0, 0.8);
}
.surface-muted {
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.06);
  background-color: rgba(255, 255, 255, 0.03);
}
.surface-raised {
  background-color: rgba(9, 11, 15, 0.85);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(16px);
}
.section-title { font-size: 1.25rem; font-weight: 700; color: hsl(var(--foreground)); }
.muted-text { font-size: 0.875rem; line-height: 1.8; color: #98a2b3; }
```

Rewrite `.card` to `@apply surface;` plus its padding (`padding: 1.5rem;`) so existing pages that use `.card` inherit the unified surface.

- [ ] **Step 2:** Verify no CSS syntax error: `node node_modules/next/dist/bin/next build` (or dev server hot reload + `curl.exe -s -o NUL -w "%{http_code}" http://localhost:3010/`).
- [ ] **Step 3:** Commit: `git add app/global.css tailwind.config.ts; git commit -m "Add shared surface and typography tokens"`.

---

### Task 2: Shared primitives and install-prompt path policy

**Files:**
- Create: `components/ui/Badge.tsx`
- Create: `components/ui/EmptyState.tsx`
- Modify: `components/ui/Icons.tsx`
- Modify: `lib/pwa.ts`
- Test: `tests/pwa.test.ts`

**Interfaces:**
- Produces:
  - `Badge({ tone?: "brand" | "success" | "warning" | "danger" | "info" | "muted", children, className? })`
  - `EmptyState({ title: string, description?: string, icon?: IconName, action?: ReactNode })`
  - new `IconName` members: `"dashboard" | "users" | "payments" | "activity" | "settings" | "logout" | "menu" | "install"`
  - `shouldShowInstallPromptOnPath(pathname: string): boolean`

- [ ] **Step 1: Write the failing test** in `tests/pwa.test.ts`:

```ts
test("install prompt is hidden on admin and auth paths only", () => {
  assert.equal(shouldShowInstallPromptOnPath("/"), true);
  assert.equal(shouldShowInstallPromptOnPath("/courses"), true);
  assert.equal(shouldShowInstallPromptOnPath("/admin"), false);
  assert.equal(shouldShowInstallPromptOnPath("/admin/login"), false);
  assert.equal(shouldShowInstallPromptOnPath("/login"), false);
  assert.equal(shouldShowInstallPromptOnPath("/register"), false);
  assert.equal(shouldShowInstallPromptOnPath("/loginfoo"), true);
});
```

- [ ] **Step 2:** Run `node --test tests/pwa.test.ts`; expect FAIL (function missing).
- [ ] **Step 3:** Implement in `lib/pwa.ts`:

```ts
const INSTALL_HIDDEN_PATHS = ["/admin", "/login", "/register"];

export function shouldShowInstallPromptOnPath(pathname: string): boolean {
  return !INSTALL_HIDDEN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
```

- [ ] **Step 4:** Create `Badge.tsx` with a tone map using only design tokens (`bg-brand-500/15 text-brand-300 ring-brand-400/25`, `bg-success/15 text-success ring-success/25`, `bg-warning/15 text-warning ring-warning/25`, `bg-danger/15 text-danger ring-danger/25`, `bg-info/15 text-info ring-info/25`, `bg-white/5 text-ink-400 ring-white/10`), base `inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1`.
- [ ] **Step 5:** Create `EmptyState.tsx` rendering an icon (default `book`), a `text-base font-semibold` title, optional muted description and optional action, centered inside `py-12`.
- [ ] **Step 6:** Add the eight icons to `Icons.tsx` using the existing 24×24 stroke style.
- [ ] **Step 7:** Run `node --test tests/pwa.test.ts` and `node node_modules/typescript/bin/tsc --noEmit`; both pass.
- [ ] **Step 8:** Commit: `git add components/ui/Badge.tsx components/ui/EmptyState.tsx components/ui/Icons.tsx lib/pwa.ts tests/pwa.test.ts; git commit -m "Add shared UI primitives and install path policy"`.

---

### Task 3: Admin shell with mobile navigation

**Files:**
- Modify: `components/admin/AdminShell.tsx`

**Interfaces:**
- Consumes: `Icon` with the names from Task 2; `.surface-raised`.

- [ ] **Step 1:** Replace the text glyph `icon` values with `IconName` values (`dashboard`, `book`, `users`, `payments`, `star`, `activity`, `shield`, `settings`) and render `<Icon name={link.icon} className="h-4 w-4" />`.
- [ ] **Step 2:** Style the desktop sidebar with `.surface`-consistent tokens: dark surface, gold active pill (`bg-brand-500/15 text-brand-200 ring-1 ring-brand-400/25`), muted inactive (`text-ink-500 hover:bg-white/5 hover:text-ink-800`).
- [ ] **Step 3:** Add a mobile nav row under the header: `md:hidden`, horizontal scroll (`hide-scrollbar`), pill links for `allLinks`, active state same as desktop, and a `LogoutButton` at the end.
- [ ] **Step 4:** Header becomes `surface-raised sticky top-0 z-30` with the page section name derived from the active link.
- [ ] **Step 5:** Verify: `tsc --noEmit`; browser check `/admin/login` (public) and DOM check that the mobile nav exists on a protected admin page after login.
- [ ] **Step 6:** Commit: `git add components/admin/AdminShell.tsx; git commit -m "Add icons and mobile navigation to the admin shell"`.

---

### Task 4: Admin pages consistency

**Files:**
- Modify: `app/admin/(portal)/page.tsx`, `app/admin/(portal)/courses/page.tsx`, `users/page.tsx`, `payments/page.tsx`, `reviews/page.tsx`, `activities/page.tsx`, `admins/page.tsx`, `account/page.tsx`

**Interfaces:**
- Consumes: `Badge`, `EmptyState`, `.surface`, `.surface-muted`.

- [ ] **Step 1:** Replace `bg-white ... rounded-xl shadow-card` blocks with `.surface p-5/p-6`.
- [ ] **Step 2:** Replace status `<span>` classes with `<Badge tone={...}>` (approved → success, pending → warning, rejected → danger, roles → brand/muted, payment confirmed → success, rejected → danger, pending → warning).
- [ ] **Step 3:** Replace empty-list paragraphs with `<EmptyState title=... description=... />`.
- [ ] **Step 4:** Keep all tables functionally identical (same columns and actions); only classes/markup wrappers change.
- [ ] **Step 5:** Verify: `tsc --noEmit` + browser check every admin route renders without console errors (logged in as superadmin).
- [ ] **Step 6:** Commit: `git add app/admin; git commit -m "Unify admin pages on shared surfaces and badges"`.

---

### Task 5: Install prompt refinement

**Files:**
- Modify: `components/pwa/InstallPrompt.tsx`

**Interfaces:**
- Consumes: `shouldShowInstallPromptOnPath` and `usePathname`.

- [ ] **Step 1:** Import `usePathname` from `next/navigation`; return `null` when `!shouldShowInstallPromptOnPath(pathname)`.
- [ ] **Step 2:** Restyle the banner with `.surface` tokens (`rounded-2xl border border-white/10 bg-[#0b0e13]/95 p-4 shadow-2xl backdrop-blur`) and keep the gold primary button via `.btn-primary`.
- [ ] **Step 3:** Verify: tests pass; browser `/` shows no banner without an install event; `/admin/login` has no banner markup.
- [ ] **Step 4:** Commit: `git add components/pwa/InstallPrompt.tsx; git commit -m "Hide install prompt on admin and auth pages"`.

---

### Task 6: Public pages normalization

**Files:**
- Modify: `app/checkout/[slug]/page.tsx`, `app/instructor/page.tsx`, `app/instructor/create-course/page.tsx`, `app/courses/[slug]/page.tsx`, `app/dashboard/page.tsx`, `app/dashboard/courses/[slug]/page.tsx`, `app/courses/page.tsx`, `app/page.tsx`

**Interfaces:**
- Consumes: `.surface`, `.surface-muted`, `Badge`, `EmptyState`.

- [ ] **Step 1:** Replace remaining `rounded-2xl border border-white/10 bg-white/80 p-6 shadow-card` occurrences with `surface p-6`.
- [ ] **Step 2:** Replace inner `bg-sand-50`/`bg-white` panels with `surface-muted p-4`.
- [ ] **Step 3:** Use `Badge` for course/enrollment/payment statuses and `EmptyState` for empty lists.
- [ ] **Step 4:** Keep all forms, actions, links and logic unchanged; only classes and wrapper markup.
- [ ] **Step 5:** Fix indentation where `PageShell` conversion left misaligned JSX (`app/courses/[slug]/page.tsx`, `app/checkout/[slug]/page.tsx`, `app/instructor/page.tsx`).
- [ ] **Step 6:** Verify: `tsc --noEmit`, tests, and browser check `/`, `/courses`, `/courses/[slug]`, `/dashboard` (logged in), `/checkout/[slug]` (logged in), `/instructor` (instructor).
- [ ] **Step 7:** Commit: `git add app; git commit -m "Normalize public pages on shared surfaces"`.

---

### Task 7: Final verification and merge

- [ ] **Step 1:** Stop dev servers; `tsc --noEmit`; `node --test "tests/**/*.test.ts"`; delete `.next`; `next build`.
- [ ] **Step 2:** Browser sweep: `/`, `/courses`, `/courses/[slug]`, `/login`, `/register`, `/admin/login`, admin portal pages, `/dashboard`, `/checkout/[slug]`, `/instructor`. No console errors; RTL; install prompt absent on admin/auth.
- [ ] **Step 3:** Push the branch and merge into `main` per the finishing flow, then push `main`.
