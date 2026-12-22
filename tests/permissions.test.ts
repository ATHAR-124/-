import test from "node:test";
import assert from "node:assert/strict";
import { canViewAi, canViewSupport } from "../lib/permissions.ts";

test("super admin always sees support and AI sections", () => {
  const superAdmin = { role: "SUPER_ADMIN", canViewSupport: false, canViewAi: false };
  assert.equal(canViewSupport(superAdmin), true);
  assert.equal(canViewAi(superAdmin), true);
});

test("regular admin needs the explicit permission", () => {
  const admin = { role: "ADMIN", canViewSupport: false, canViewAi: false };
  assert.equal(canViewSupport(admin), false);
  assert.equal(canViewAi(admin), false);

  const allowed = { role: "ADMIN", canViewSupport: true, canViewAi: true };
  assert.equal(canViewSupport(allowed), true);
  assert.equal(canViewAi(allowed), true);
});

test("permissions are independent of each other", () => {
  const supportOnly = { role: "ADMIN", canViewSupport: true, canViewAi: false };
  assert.equal(canViewSupport(supportOnly), true);
  assert.equal(canViewAi(supportOnly), false);

  const aiOnly = { role: "ADMIN", canViewSupport: false, canViewAi: true };
  assert.equal(canViewSupport(aiOnly), false);
  assert.equal(canViewAi(aiOnly), true);
});
