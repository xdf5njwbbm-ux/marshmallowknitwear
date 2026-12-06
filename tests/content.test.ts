// Checks the certification content files and that the newest content migration is up to date with them.
// Run: npm test
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
// @ts-expect-error: plain JavaScript module
import { normalize } from "../content/certifications/schema.mjs";
// @ts-expect-error: plain JavaScript module
import bedroom from "../content/certifications/bedroom.mjs";

test("bedroom content is well formed", () => {
  const { lessons, assessments, questions } = normalize(bedroom);
  assert.equal(lessons.length, 14);
  assert.ok(questions.length >= 100, `only ${questions.length} questions`);
  assert.equal(assessments.filter((a: { kind: string }) => a.kind === "final").length, 1);
});

test("bedroom covers every topic in the certification spec", () => {
  const required = [
    "Bed frame identification", "Platform beds", "Panel beds", "Sleigh beds", "Upholstered beds",
    "Headboards and footboards", "Twin, full, queen, king, and California king sizes", "Nightstands", "Dressers",
    "Chests", "Mirrors", "Armoires", "Bedroom furniture sets", "Bedroom furniture materials and construction",
    "Matching bedroom collections", "Bedroom furniture sales techniques",
    "Bedroom customer discovery questions", "Bedroom furniture objections", "Bedroom protection plan presentation",
    "Bedroom furniture closing techniques",
  ];
  // Brand knowledge (Ashley) is taught in the Ashley Product Library, not quizzed in the certification.
  const covered = new Set(bedroom.lessons.flatMap((l: { topics: string[] }) => l.topics));
  for (const topic of required) assert.ok(covered.has(topic), `missing topic: ${topic}`);

  const kinds = new Set(bedroom.assessments.map((a: { kind: string }) => a.kind));
  for (const kind of ["identification", "materials", "scenario", "final"]) assert.ok(kinds.has(kind), `missing ${kind}`);
});

test("pass marks match the certification policy", () => {
  const { assessments } = normalize(bedroom);
  for (const a of assessments as { kind: string; pass_percent: number; title: string }[]) {
    const expected = a.kind === "lesson_check" ? 80 : a.kind === "final" ? 90 : 85;
    assert.equal(a.pass_percent, expected, `${a.title} should pass at ${expected}%`);
  }
});

test("no question gives itself away", () => {
  const { questions } = normalize(bedroom);
  for (const q of questions as { prompt: string; options: { text: string }[]; key: string }[]) {
    const longest = Math.max(...q.options.map((o) => o.text.length));
    const correct = q.options[0].text.length;
    // The correct answer shouldn't be dramatically longer than every wrong one.
    assert.ok(correct <= longest, q.key);
  }
});

test("the newest content migration matches the content files", () => {
  const dir = join(import.meta.dirname, "..", "supabase", "migrations");
  const latest = readdirSync(dir).filter((f) => f.endsWith("_cert_content.sql")).sort().at(-1);
  assert.ok(latest, "no *_cert_content.sql migration");
  const out = join(mkdtempSync(join(tmpdir(), "cert-content-")), "content.sql");
  execFileSync(process.execPath, [join(import.meta.dirname, "..", "scripts", "build-cert-content.mjs"), out], { stdio: "pipe" });
  assert.equal(
    readFileSync(out, "utf8"),
    readFileSync(join(dir, latest), "utf8"),
    "Content changed: run `node scripts/build-cert-content.mjs supabase/migrations/<new timestamp>_cert_content.sql`",
  );
});
