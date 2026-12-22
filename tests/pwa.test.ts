import test from "node:test";
import assert from "node:assert/strict";
import { isIosDevice, isIosInstallable, isStandalone, safeStorageGet, safeStorageSet, shouldShowInstallHint, shouldShowInstallPromptOnPath } from "../lib/pwa.ts";

test("isIosDevice detects iPhone and iPad user agents", () => {
  assert.equal(isIosDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15"), true);
  assert.equal(isIosDevice("Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X)"), true);
  assert.equal(isIosDevice("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), false);
  assert.equal(isIosDevice("Mozilla/5.0 (Linux; Android 14; Pixel 8)"), false);
});

test("isStandalone treats installed display modes and iOS standalone as installed", () => {
  assert.equal(isStandalone("standalone", false), true);
  assert.equal(isStandalone("minimal-ui", false), true);
  assert.equal(isStandalone("fullscreen", false), true);
  assert.equal(isStandalone("browser", true), true);
  assert.equal(isStandalone("browser", false), false);
});

test("shouldShowInstallHint hides when installed or dismissed", () => {
  assert.equal(shouldShowInstallHint({ isIos: false, standalone: true, dismissed: false }), false);
  assert.equal(shouldShowInstallHint({ isIos: true, standalone: false, dismissed: true }), false);
  assert.equal(shouldShowInstallHint({ isIos: true, standalone: false, dismissed: false }), true);
});

test("safeStorageGet tolerates blocked storage", () => {
  const blocked = {
    getItem() {
      throw new Error("SecurityError");
    },
  };
  assert.equal(safeStorageGet(blocked, "k"), null);
  assert.equal(safeStorageGet(null, "k"), null);
  assert.equal(safeStorageGet({ getItem: () => "1" }, "k"), "1");
});

test("safeStorageSet never throws", () => {
  const blocked = {
    setItem() {
      throw new Error("QuotaExceededError");
    },
  };
  assert.doesNotThrow(() => safeStorageSet(blocked, "k", "1"));
  assert.doesNotThrow(() => safeStorageSet(null, "k", "1"));
});

test("isIosInstallable covers iPadOS desktop user agents", () => {
  assert.equal(isIosInstallable("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)", 5), true);
  assert.equal(isIosInstallable("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5), true);
  assert.equal(isIosInstallable("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0), false);
  assert.equal(isIosInstallable("Mozilla/5.0 (Windows NT 10.0; Win64; x64)", 0), false);
});

test("install prompt is hidden on admin and auth paths only", () => {
  assert.equal(shouldShowInstallPromptOnPath("/"), true);
  assert.equal(shouldShowInstallPromptOnPath("/courses"), true);
  assert.equal(shouldShowInstallPromptOnPath("/admin"), false);
  assert.equal(shouldShowInstallPromptOnPath("/admin/login"), false);
  assert.equal(shouldShowInstallPromptOnPath("/login"), false);
  assert.equal(shouldShowInstallPromptOnPath("/register"), false);
  assert.equal(shouldShowInstallPromptOnPath("/loginfoo"), true);
});
