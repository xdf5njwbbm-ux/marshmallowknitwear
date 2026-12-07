// Spanish (and any later language) for the certification content.
//
// content/translations/<locale>/<file>.mjs mirrors content/certifications/<file>.mjs by key:
//   export default {
//     lessons:     { "living.sofas": { title, summary, topics: [...], body: `markdown` } },
//     assessments: { "living.final": { title, description } },      // lesson checks default to "<lesson title>: ..."
//     questions:   { "living.sofas.check.q1": { q, a: [...], why } }, // a: same order as the English (first = correct)
//   }
// content/translations/<locale>/categories.mjs has { "<category id>": { name, description } }.
//
// content/translations/<locale>/sources.json records the md5 of each English field when it was translated. The
// database only serves a translation while that md5 still matches the English, so a changed lesson or question
// falls back to English (and shows up in the administrator's translation report) until it's translated again.
//   node scripts/translations.mjs status        lists what's missing or out of date
//   node scripts/translations.mjs accept KEY..  records that KEY's translation matches today's English (--all for all)
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const LOCALES = ["es"];
const DIR = new URL("./", import.meta.url);

export const md5 = (text) => createHash("md5").update(text ?? "", "utf8").digest("hex");
/** Matches public.tr_md5_list(): the items joined by newlines. */
export const md5List = (items) => md5((items ?? []).join("\n"));

const PICTURE = /\s*\[\[(?:photo|diagram):[a-z0-9-]+\]\]/g;

/** The English fields of every translatable row, with each field's md5 (what sources.json records). */
export function englishFields(normalized, categories = {}) {
  const rows = [];
  for (const l of normalized.lessons) {
    if (l.content_status !== "published") continue;
    rows.push({ kind: "lesson", key: l.key, en: { title: l.title, summary: l.summary, body: l.body, topics: l.topics } });
  }
  for (const a of normalized.assessments) {
    if (a.content_status !== "published") continue;
    rows.push({ kind: "assessment", key: a.key, lesson_key: a.lesson_key, en: { title: a.title, description: a.description } });
  }
  for (const q of normalized.questions) {
    rows.push({ kind: "question", key: q.key, en: { prompt: q.prompt, options: q.options.map((o) => o.text), explanation: q.explanation } });
  }
  for (const [id, c] of Object.entries(categories)) rows.push({ kind: "category", key: id, en: c });
  return rows.map((r) => ({ ...r, md5: Object.fromEntries(Object.entries(r.en).map(([f, v]) => [f, Array.isArray(v) ? md5List(v) : md5(v)])) }));
}

export async function loadLocale(locale, file) {
  const path = new URL(`./${locale}/${file}`, DIR);
  if (!existsSync(path)) return null;
  return (await import(pathToFileURL(path.pathname).href + `?v=${Date.now()}`)).default;
}

export function loadSources(locale) {
  const path = new URL(`./${locale}/sources.json`, DIR);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
}

/**
 * The translated fields for one English row, or { problem } if the translation is malformed.
 * Question prompts get the English picture markers appended, so pictures never need translating.
 */
export function translatedFields(row, tr, lessonTitles) {
  if (row.kind === "lesson") {
    const t = tr.lessons?.[row.key];
    if (!t) return null;
    for (const f of ["title", "summary", "body"]) if (typeof t[f] !== "string") return { problem: `${row.key}: missing ${f}` };
    if (!Array.isArray(t.topics) || t.topics.length !== row.en.topics.length) return { problem: `${row.key}: topics must match the English count` };
    const pics = (s) => [...s.matchAll(/\]\(((?:photo|diagram):[a-z0-9-]+)\)/g)].map((m) => m[1]).join(" ");
    if (pics(t.body.trim()) !== pics(row.en.body)) return { problem: `${row.key}: the body must use the same pictures, in the same order` };
    return { title: t.title.trim(), summary: t.summary.trim(), body: t.body.trim(), topics: t.topics.map((s) => s.trim()) };
  }
  if (row.kind === "assessment") {
    const t = tr.assessments?.[row.key];
    if (t) return { title: t.title.trim(), description: (t.description ?? "").trim() };
    // A lesson check is named after its lesson: "<lesson title>: evaluación de conocimientos".
    if (row.lesson_key && lessonTitles[row.lesson_key] && row.en.description === "") {
      return { title: `${lessonTitles[row.lesson_key]}: evaluación de conocimientos`, description: "" };
    }
    return null;
  }
  if (row.kind === "question") {
    const t = tr.questions?.[row.key];
    if (!t) return null;
    if (typeof t.q !== "string" || typeof t.why !== "string") return { problem: `${row.key}: needs q and why` };
    if (/\[\[(?:photo|diagram):/.test(t.q)) return { problem: `${row.key}: leave picture markers out; they're added from the English` };
    if (!Array.isArray(t.a) || t.a.length !== row.en.options.length) return { problem: `${row.key}: needs ${row.en.options.length} answers` };
    if (new Set(t.a.map((s) => s.trim().toLowerCase())).size !== t.a.length) return { problem: `${row.key}: answers must be different` };
    const markers = (row.en.prompt.match(PICTURE) ?? []).join("");
    return { prompt: t.q.trim() + markers, options: t.a.map((s) => s.trim()), explanation: t.why.trim() };
  }
  if (row.kind === "category") {
    const t = tr[row.key];
    if (!t) return null;
    return { name: t.name.trim(), description: t.description.trim() };
  }
  return null;
}

/**
 * Translation rows for the database: { kind, key, locale, fields, sources }, plus the status of every English row
 * ("ok", "missing" or "out_of_date") and any malformed translations.
 */
export function buildTranslations(locale, normalized, tr, sources, categories = {}) {
  const rows = englishFields(normalized, categories);
  const lessonTitles = Object.fromEntries(
    rows.filter((r) => r.kind === "lesson").map((r) => [r.key, tr?.lessons?.[r.key]?.title?.trim()]),
  );
  const out = [];
  const status = [];
  const problems = [];
  for (const row of rows) {
    const fields = tr ? translatedFields(row, tr, lessonTitles) : null;
    if (fields?.problem) {
      problems.push(fields.problem);
      continue;
    }
    if (!fields) {
      status.push({ kind: row.kind, key: row.key, status: "missing" });
      continue;
    }
    // Auto-named lesson checks follow their lesson, so they're as current as the English.
    const recorded = row.kind === "assessment" && !tr.assessments?.[row.key] ? row.md5 : sources[`${row.kind}:${row.key}`];
    const current = recorded && Object.keys(row.md5).every((f) => recorded[f] === row.md5[f]);
    status.push({ kind: row.kind, key: row.key, status: current ? "ok" : "out_of_date" });
    out.push({ kind: row.kind, key: row.key, locale, fields, sources: recorded ?? {} });
  }
  return { rows: out, status, problems, english: rows };
}
