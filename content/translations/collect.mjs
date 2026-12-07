// Merges a folder of translation parts (each `export default { lessons?, assessments?, questions? }`) into one
// translation, so long translations can be kept one lesson per file. Duplicate keys are an error.
import { readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

export async function collect(dirUrl) {
  const dir = fileURLToPath(dirUrl);
  const out = { lessons: {}, assessments: {}, questions: {} };
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".mjs")).sort()) {
    const part = (await import(pathToFileURL(dir + name).href)).default;
    for (const section of Object.keys(out)) {
      for (const [key, value] of Object.entries(part[section] ?? {})) {
        if (key in out[section]) throw new Error(`${name}: ${section} "${key}" is translated twice`);
        out[section][key] = value;
      }
    }
  }
  return out;
}
