import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import manifest from "../app/manifest.ts";

test("manifest exposes the app metadata and existing icons", () => {
  const m = manifest();
  assert.equal(m.short_name, "أثر");
  assert.equal(m.display, "standalone");
  assert.equal(m.dir, "rtl");
  assert.equal(m.lang, "ar");
  assert.equal(m.start_url, "/");
  assert.equal(m.theme_color, "#07090d");
  const icons = m.icons ?? [];
  assert.deepEqual(icons.map((i) => i.sizes).sort(), ["192x192", "512x512", "512x512"]);
  assert.ok(icons.some((i) => i.purpose === "maskable"));
  for (const icon of icons) {
    const file = join(process.cwd(), "public", String(icon.src).replace(/^\//, ""));
    assert.ok(existsSync(file), `missing icon ${icon.src}`);
  }
});
