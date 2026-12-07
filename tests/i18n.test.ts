// English / Español: every piece of interface text has Spanish, with the same placeholders.
// Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
// @ts-expect-error: plain JavaScript module
import { dynamicCalls, marked } from "../scripts/i18n-keys.mjs";
import es from "../src/i18n/es.ts";

const keys: Map<string, string> = marked();
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

test("every interface text has Spanish", () => {
  const missing = [...keys.keys()].filter((k) => !(k in es));
  assert.deepEqual(missing, [], `No Spanish for:\n${missing.map((k) => `  ${JSON.stringify(k)} (${keys.get(k)})`).join("\n")}`);
});

test("Spanish keeps every placeholder", () => {
  const wrong = Object.entries(es).filter(([en, sp]) => placeholders(en) !== placeholders(sp));
  assert.deepEqual(wrong.map(([en]) => en), []);
});

test("the dictionary has no leftovers", () => {
  const unused = Object.keys(es).filter((k) => !keys.has(k));
  assert.deepEqual(unused, [], "Spanish entries no longer used: remove them from src/i18n/es.ts");
});

test("translated text is written as plain strings, so it can be checked", () => {
  assert.deepEqual(dynamicCalls(), []);
});

test("Spanish isn't left in English by mistake", () => {
  // Words that are the same in both languages, brand names and codes are fine; whole English sentences aren't.
  const same = Object.entries(es).filter(([en, sp]) => en === sp && /[a-z]{3,} [a-z]{3,} [a-z]{3,}/i.test(en));
  assert.deepEqual(same.map(([en]) => en), []);
});
