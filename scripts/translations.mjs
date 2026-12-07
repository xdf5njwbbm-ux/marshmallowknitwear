// Reports and records the state of the content translations (see content/translations/translate.mjs).
//   node scripts/translations.mjs status            what's missing or out of date, per locale
//   node scripts/translations.mjs accept --all      record every current translation as matching today's English
//   node scripts/translations.mjs accept KEY ...    the same for some keys (lesson, assessment or question keys,
//                                                    or category ids)
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { normalize } from "../content/certifications/schema.mjs";
import CATEGORY_ENGLISH from "../content/translations/categories-en.mjs";
import { buildTranslations, loadLocale, loadSources, LOCALES } from "../content/translations/translate.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CONTENT = join(ROOT, "content", "certifications");
const [command = "status", ...args] = process.argv.slice(2);

/** Every English row with its translation status, for one locale. */
export async function report(locale) {
  const all = [];
  const problems = [];
  for (const file of readdirSync(CONTENT).filter((f) => f.endsWith(".mjs") && f !== "schema.mjs").sort()) {
    const { default: content } = await import(pathToFileURL(join(CONTENT, file)).href);
    const built = buildTranslations(locale, normalize(content), await loadLocale(locale, file), loadSources(locale));
    all.push(...built.status.map((s) => ({ ...s, file, md5: built.english.find((e) => e.kind === s.kind && e.key === s.key).md5 })));
    problems.push(...built.problems);
  }
  const cats = await loadLocale(locale, "categories.mjs");
  const built = buildTranslations(locale, { lessons: [], assessments: [], questions: [] }, cats ?? {}, loadSources(locale), CATEGORY_ENGLISH);
  all.push(...built.status.map((s) => ({ ...s, file: "categories.mjs", md5: built.english.find((e) => e.key === s.key).md5 })));
  return { rows: all, problems };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const locale of LOCALES) {
    const { rows, problems } = await report(locale);
    if (command === "status") {
      const gaps = rows.filter((r) => r.status !== "ok");
      console.log(`${locale}: ${rows.length - gaps.length} of ${rows.length} translated and current`);
      for (const g of gaps.slice(0, 200)) console.log(`  ${g.status.padEnd(11)} ${g.kind.padEnd(10)} ${g.key}`);
      if (gaps.length > 200) console.log(`  ... and ${gaps.length - 200} more`);
      for (const p of problems) console.log(`  problem: ${p}`);
    } else if (command === "accept") {
      const sources = loadSources(locale);
      const want = new Set(args.filter((a) => a !== "--all"));
      let n = 0;
      for (const r of rows) {
        if (r.status === "missing") continue;
        if (r.kind === "assessment" && !sources[`${r.kind}:${r.key}`] && r.status === "ok") continue; // auto-named check
        if (!args.includes("--all") && !want.has(r.key)) continue;
        sources[`${r.kind}:${r.key}`] = r.md5;
        n++;
      }
      const sorted = Object.fromEntries(Object.entries(sources).sort(([a], [b]) => a.localeCompare(b)));
      writeFileSync(join(ROOT, "content", "translations", locale, "sources.json"), JSON.stringify(sorted, null, 1) + "\n");
      console.log(`${locale}: recorded ${n} translations as current`);
    }
  }
}
