// Lists the interface text in src/ that's marked for translation: t("..."), msg("...") and <T text="...">.
//   node scripts/i18n-keys.mjs            prints the English keys that have no Spanish yet
//   node scripts/i18n-keys.mjs --unused   prints Spanish entries no longer used anywhere
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(ts|tsx)$/.test(f) && !f.endsWith(".test.ts") && !/i18n[\\/](index\.tsx|es\.ts)$/.test(p) ? [p] : [];
  });
}

// A JavaScript string literal in double quotes, with escapes.
const STR = String.raw`"((?:[^"\\]|\\.)*)"`;
const PATTERNS = [new RegExp(String.raw`\b(?:t|msg)\(\s*` + STR, "g"), new RegExp(String.raw`<T\s+text=\{?` + STR, "g")];

export function marked() {
  const keys = new Map();
  for (const file of files(join(ROOT, "src"))) {
    const src = readFileSync(file, "utf8");
    for (const re of PATTERNS) {
      for (const m of src.matchAll(re)) {
        const key = JSON.parse(`"${m[1]}"`);
        if (!keys.has(key)) keys.set(key, file.slice(ROOT.length));
      }
    }
  }
  return keys;
}

/** Calls to t() whose text isn't a plain string literal, which can't be checked for a translation. */
export function dynamicCalls() {
  const out = [];
  for (const file of files(join(ROOT, "src"))) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/\bt\(\s*`/g)) out.push(`${file.slice(ROOT.length)}: t(\`...\`)`);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { default: es } = await import(pathToFileURL(join(ROOT, "src", "i18n", "es.ts")).href).catch(() => ({ default: {} }));
  const keys = marked();
  if (process.argv.includes("--unused")) {
    for (const k of Object.keys(es)) if (!keys.has(k)) console.log(JSON.stringify(k));
  } else {
    let n = 0;
    for (const [k, file] of keys) if (!(k in es)) (console.log(`${JSON.stringify(k)}  // ${file}`), n++);
    console.error(`${n} of ${keys.size} keys missing Spanish`);
    for (const d of dynamicCalls()) console.error(`dynamic: ${d}`);
  }
}
