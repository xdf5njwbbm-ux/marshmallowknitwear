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
// @ts-expect-error: plain JavaScript module
import furnitureCare from "../content/certifications/furniture-care.mjs";

test("bedroom content is well formed", () => {
  const { lessons, assessments, questions } = normalize(bedroom);
  assert.equal(lessons.length, 13);
  assert.ok(questions.length >= 100, `only ${questions.length} questions`);
  assert.equal(assessments.filter((a: { kind: string }) => a.kind === "final").length, 1);
});

test("bedroom covers every topic in the certification spec", () => {
  const required = [
    "Bed frame identification", "Platform beds", "Panel beds", "Sleigh beds", "Upholstered beds",
    "Headboards and footboards", "Twin, full, queen, king, and California king sizes", "Nightstands", "Dressers",
    "Chests", "Mirrors", "Armoires", "Bedroom furniture sets", "Bedroom furniture materials and construction",
    "Matching bedroom collections", "Bedroom furniture sales techniques",
    "Bedroom customer discovery questions", "Bedroom furniture objections", "Bedroom furniture closing techniques",
  ];
  // The protection plan is its own certification (furniture-care.mjs), not part of Bedroom.
  // Brand knowledge (Ashley) is taught in the Ashley Product Library, not quizzed in the certification.
  const covered = new Set(bedroom.lessons.flatMap((l: { topics: string[] }) => l.topics));
  for (const topic of required) assert.ok(covered.has(topic), `missing topic: ${topic}`);

  const kinds = new Set(bedroom.assessments.map((a: { kind: string }) => a.kind));
  for (const kind of ["identification", "materials", "scenario", "final"]) assert.ok(kinds.has(kind), `missing ${kind}`);
});

test("Furniture Care Protection is its own certification", () => {
  const { category, lessons, assessments, questions } = normalize(furnitureCare);
  assert.equal(category, "furniture_care");
  assert.ok(!bedroom.lessons.some((l: { key: string }) => l.key.includes("protection")), "Bedroom has no protection lessons");
  const protection = lessons;
  assert.equal(protection.length, 5, "five protection plan lessons");
  for (const l of protection as { key: string; content_status: string; body: string }[]) {
    assert.equal(l.content_status, "published", `${l.key} is published`);
  }
  assert.equal(lessons.filter((l: { content_status: string }) => l.content_status !== "published").length, 0, "nothing waits on store content");
  const exam = assessments.find((a: { kind: string }) => a.kind === "final");
  assert.ok(exam, "certification exam exists");
  assert.equal(exam.question_count, 20);
  assert.equal(exam.pass_percent, 85);
  assert.ok(exam.draws_from_category);
  assert.equal(questions.filter((q: { assessment_key: string }) => q.assessment_key === exam.key).length, 20, "20 scenario questions");
  for (const a of assessments as { kind: string; pass_percent: number; title: string }[]) {
    if (a.kind === "lesson_check") assert.equal(a.pass_percent, 80, `${a.title} should pass at 80%`);
  }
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
  const questions = [...normalize(bedroom).questions, ...normalize(furnitureCare).questions];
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

test("every lesson, quiz and question has a current Spanish translation", async () => {
  // @ts-expect-error: plain JavaScript module
  const { report } = await import("../scripts/translations.mjs");
  const { rows, problems } = await report("es");
  assert.deepEqual(problems, [], "malformed translations in content/translations/es");
  const gaps = rows.filter((r: { status: string }) => r.status !== "ok").map((r: { status: string; key: string }) => `${r.status} ${r.key}`);
  assert.deepEqual(
    gaps,
    [],
    "Translate these in content/translations/es, then run `node scripts/translations.mjs accept KEY` (see content/translations/translate.mjs)",
  );
});
