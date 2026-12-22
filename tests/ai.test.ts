import test from "node:test";
import assert from "node:assert/strict";
import { buildAssistantSystemPrompt } from "../lib/ai.ts";

test("assistant prompt contains only the courses it was given", () => {
  const prompt = buildAssistantSystemPrompt([
    { title: "تطوير الذات", slug: "self-dev", category: "تطوير", isFree: false, price: 300 },
    { title: "التواصل", slug: "communication", category: null, isFree: true, price: 0 },
  ]);

  assert.match(prompt, /تطوير الذات/);
  assert.match(prompt, /300 جنيه/);
  assert.match(prompt, /التواصل/);
  assert.match(prompt, /مجاني/);
  assert.match(prompt, /\/courses\/self-dev/);
  assert.doesNotMatch(prompt, /كورس مش موجود/);
});

test("assistant prompt forbids inventing prices, discounts and refunds", () => {
  const prompt = buildAssistantSystemPrompt([]);
  assert.match(prompt, /لا تخترع أسعارًا أو خصومات أو استرداد أموال أو وعودًا/);
  assert.match(prompt, /هتمرره لمالك المنصة/);
});

test("assistant prompt states clearly when there are no courses", () => {
  assert.match(buildAssistantSystemPrompt([]), /لا توجد كورسات منشورة حاليًا/);
});
