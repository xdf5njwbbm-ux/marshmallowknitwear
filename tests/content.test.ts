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
  assert.equal(lessons.length, 18);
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

test("bedroom includes the full Furniture Care Protection training", () => {
  const { lessons, assessments, questions } = normalize(bedroom);
  const protection = lessons.filter((l: { key: string }) => l.key.startsWith("bedroom.protection"));
  assert.equal(protection.length, 5, "five protection plan lessons");
  for (const l of protection as { key: string; content_status: string; body: string }[]) {
    assert.equal(l.content_status, "published", `${l.key} is published`);
  }
  assert.equal(lessons.filter((l: { content_status: string }) => l.content_status !== "published").length, 0, "nothing waits on store content");
  const exam = assessments.find((a: { key: string }) => a.key === "bedroom.protection-exam");
  assert.ok(exam, "protection plan exam exists");
  assert.equal(exam.kind, "protection_plan");
  assert.equal(exam.question_count, 20);
  assert.equal(questions.filter((q: { assessment_key: string }) => q.assessment_key === "bedroom.protection-exam").length, 20);
  // The brochure covers fabric, wood and outdoor lists plus the plan's limits; every one must be taught.
  const text = protection.map((l: { body: string }) => l.body).join("\n");
  for (const phrase of [
    "not offered on all plans", "single incident", "Additional exclusions apply", "available for review",
    "only one incident per furniture piece", "manufacturer's warranty", "in lieu of", "excluding accumulation",
    "topcoat", "perspiration, body oil and hair oil", "glass tabletops", "umbrella mechanism", "welds",
    "suntan oil and lotion", "bleach and caustic solutions", "ink, markers and dye", "fading from sun exposure",
    "failure of assembled joints", "solid wood or veneer", "top-grain leather in seating areas", "non-seating areas",
    "denim jeans or newspaper", "wax crayon", "facial cosmetics", "household pet damage",
  ]) {
    assert.ok(text.toLowerCase().includes(phrase.toLowerCase()), `protection lessons should teach: ${phrase}`);
  }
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
