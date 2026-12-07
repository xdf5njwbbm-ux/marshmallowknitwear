// Shape and rules for certification content files (content/certifications/<category>.mjs).
// Used by scripts/build-cert-content.mjs and tests/content.test.ts.
//
// A content file default-exports:
//   {
//     category: "bedroom",
//     lessons: [{ key, title, summary, minutes, topics: [...], body: "markdown",
//                 check?: { title?, pass?, count?, questions: [...] },
//                 awaiting?: "what store content is still needed" }],
//     assessments: [{ key, kind, title, description?, pass, count, drawsFromCategory?,
//                     questions?: [...], awaiting?: "..." }],
//   }
// A question is { q: "prompt", a: ["correct answer", "wrong", "wrong", ...], why: "explanation", img?: [...] }.
// The first answer is the correct one; options are shuffled for every attempt. `img` adds pictures to the question
// ("photo:key" from content/visuals/photos.json or "diagram:name" from content/visuals/diagrams.json); they're shown
// as Photo A, B, C so the label never gives the answer away. Lesson bodies use "![Label](photo:key)" lines.
//
// Keys are permanent: questions are keyed by position (lesson key + .q1, .q2 ...), so add new
// questions at the end of a list and never reorder. Removing an item retires it; history is kept.

import { readFileSync } from "node:fs";

const visuals = (file) => JSON.parse(readFileSync(new URL(`../visuals/${file}`, import.meta.url), "utf8"));
export const PHOTOS = visuals("photos.json");
export const DIAGRAMS = visuals("diagrams.json");
const REF = /^(photo|diagram):([a-z0-9-]+)$/;

/** Problems with a picture reference ("photo:key" or "diagram:name"), or null if it's fine. */
export function refProblem(ref) {
  const m = REF.exec(ref ?? "");
  if (!m) return `"${ref}" isn't a picture reference (use photo:key or diagram:name)`;
  if (m[1] === "photo" && !PHOTOS[m[2]]) return `unknown photo "${m[2]}"`;
  if (m[1] === "diagram" && !DIAGRAMS[m[2]]) return `unknown diagram "${m[2]}"`;
  return null;
}

export const KINDS = ["identification", "configuration", "materials", "brand", "scenario", "protection_plan", "final"];
export const LESSON_CHECK_DEFAULTS = { pass: 80, count: 10 };
const KEY = /^[a-z0-9_.-]{3,80}$/;

/** Flattens a content file into rows, or throws with every problem found. */
export function normalize(content) {
  const problems = [];
  const fail = (msg) => problems.push(msg);
  const keys = new Set();
  const useKey = (key, where) => {
    if (!KEY.test(key)) fail(`${where}: key "${key}" must match ${KEY}`);
    if (keys.has(key)) fail(`${where}: duplicate key "${key}"`);
    keys.add(key);
  };

  const category = content.category;
  if (!/^[a-z][a-z_]{1,39}$/.test(category ?? "")) fail(`category "${category}" is not a valid id`);

  const lessons = [];
  const assessments = [];
  const questions = [];

  const addQuestions = (list, assessmentKey, where) => {
    (list ?? []).forEach((item, i) => {
      const key = `${assessmentKey}.q${i + 1}`;
      const at = `${where} question ${i + 1}`;
      useKey(key, at);
      if (typeof item.q !== "string" || item.q.trim().length < 5) fail(`${at}: prompt is too short`);
      if (!Array.isArray(item.a) || item.a.length < 2 || item.a.length > 6) fail(`${at}: needs 2 to 6 answers`);
      const texts = (item.a ?? []).map((s) => String(s).trim().toLowerCase());
      if (new Set(texts).size !== texts.length) fail(`${at}: answers must be different`);
      if (texts.some((t) => !t)) fail(`${at}: empty answer`);
      if (texts.some((t) => /^(all|none|both) of the above|^(a|b|c|d) and (a|b|c|d)$/.test(t))) {
        fail(`${at}: answers are shuffled, so "all/none of the above" style options don't work`);
      }
      if (typeof item.why !== "string" || item.why.trim().length < 10) fail(`${at}: explanation is missing`);
      const pictures = item.img ?? [];
      if (!Array.isArray(pictures) || pictures.length > 4) fail(`${at}: img must be a list of up to 4 pictures`);
      for (const ref of pictures) {
        const problem = refProblem(ref);
        if (problem) fail(`${at}: ${problem}`);
      }
      const prompt = [item.q.trim(), ...pictures.map((ref) => `[[${ref}]]`)].join(" ");
      if (prompt.length > 1000) fail(`${at}: prompt is too long`);
      questions.push({
        key,
        assessment_key: assessmentKey,
        prompt,
        options: (item.a ?? []).map((text, j) => ({ id: String.fromCharCode(97 + j), text: String(text).trim() })),
        correct_option: "a",
        explanation: (item.why ?? "").trim(),
      });
    });
  };

  (content.lessons ?? []).forEach((lesson, i) => {
    const where = `lesson "${lesson.key}"`;
    useKey(lesson.key, where);
    const awaiting = typeof lesson.awaiting === "string";
    if (!lesson.title) fail(`${where}: missing title`);
    if (!awaiting && (lesson.body ?? "").trim().length < 200) fail(`${where}: body is too short`);
    for (const m of (lesson.body ?? "").matchAll(/!\[[^\]]+\]\(([^)]+)\)/g)) {
      const problem = refProblem(m[1]);
      if (problem) fail(`${where}: ${problem}`);
    }
    if (!awaiting && !lesson.check) fail(`${where}: every published lesson needs a knowledge check`);
    if (awaiting && lesson.check) fail(`${where}: a lesson waiting on content can't have a check yet`);
    lessons.push({
      key: lesson.key,
      category_id: category,
      title: lesson.title,
      summary: lesson.summary ?? "",
      body: awaiting ? "" : lesson.body.trim(),
      topics: lesson.topics ?? [],
      minutes: lesson.minutes ?? 5,
      sort_order: (i + 1) * 10,
      content_status: awaiting ? "awaiting_content" : "published",
      awaiting_note: awaiting ? lesson.awaiting : null,
    });
    if (lesson.check) {
      const check = { ...LESSON_CHECK_DEFAULTS, ...lesson.check };
      const key = `${lesson.key}.check`;
      useKey(key, `${where} check`);
      const bank = (check.questions ?? []).length;
      if (bank < check.count) fail(`${where} check: ${bank} questions but draws ${check.count}`);
      assessments.push({
        key,
        category_id: category,
        lesson_key: lesson.key,
        kind: "lesson_check",
        title: check.title ?? `${lesson.title}: knowledge check`,
        description: "",
        pass_percent: check.pass,
        question_count: check.count,
        draws_from_category: false,
        sort_order: (i + 1) * 10,
        content_status: "published",
        awaiting_note: null,
      });
      addQuestions(check.questions, key, `${where} check`);
    }
  });

  let finals = 0;
  (content.assessments ?? []).forEach((a, i) => {
    const where = `assessment "${a.key}"`;
    useKey(a.key, where);
    if (!KINDS.includes(a.kind)) fail(`${where}: kind must be one of ${KINDS.join(", ")}`);
    if (a.kind === "final") finals += 1;
    const awaiting = typeof a.awaiting === "string";
    if (!(a.pass >= 1 && a.pass <= 100)) fail(`${where}: pass must be 1-100`);
    if (!(a.count >= 1 && a.count <= 100)) fail(`${where}: count must be 1-100`);
    if (a.kind === "final" && !a.drawsFromCategory) fail(`${where}: the final exam should draw from the whole category`);
    if (awaiting && (a.questions ?? []).length) fail(`${where}: waiting on content but has questions`);
    if (!awaiting && !a.drawsFromCategory && (a.questions ?? []).length < a.count) {
      fail(`${where}: ${(a.questions ?? []).length} questions but draws ${a.count}`);
    }
    assessments.push({
      key: a.key,
      category_id: category,
      lesson_key: null,
      kind: a.kind,
      title: a.title,
      description: a.description ?? "",
      pass_percent: a.pass,
      question_count: a.count,
      draws_from_category: Boolean(a.drawsFromCategory),
      sort_order: 1000 + (i + 1) * 10,
      content_status: awaiting ? "awaiting_content" : "published",
      awaiting_note: awaiting ? a.awaiting : null,
    });
    addQuestions(a.questions, a.key, where);
  });
  if (finals !== 1) fail(`category needs exactly one final exam (found ${finals})`);

  // The final exam's bank: every published question in the category.
  const finalExam = assessments.find((a) => a.kind === "final");
  if (finalExam && finalExam.content_status === "published") {
    const published = new Set(assessments.filter((a) => a.content_status === "published").map((a) => a.key));
    const bank = questions.filter((q) => published.has(q.assessment_key)).length;
    if (bank < finalExam.question_count) fail(`final exam draws ${finalExam.question_count} but the category has ${bank}`);
  }

  if (problems.length) throw new Error(`Content problems in "${category}":\n- ${problems.join("\n- ")}`);
  return { category, lessons, assessments, questions };
}
