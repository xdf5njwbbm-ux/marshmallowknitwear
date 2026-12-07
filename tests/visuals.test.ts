import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Training pictures: photos come from the store's own website, and every diagram a lesson can name is drawn.

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const photos = JSON.parse(read("content/visuals/photos.json")) as Record<string, Record<string, string | null>>;
const diagrams = JSON.parse(read("content/visuals/diagrams.json")) as Record<string, string>;
const drawn = read("src/visuals/Diagrams.tsx");

const STORE_PHOTO = /^https:\/\/cdn11\.bigcommerce\.com\/s-9q5n7wn3rf\/images\/stencil\/1280x1280\/products\/\d+\/\d+\/[^/?]+\?c=1$/;

test("every training photo comes from the store website and says what it shows", () => {
  for (const [key, p] of Object.entries(photos)) {
    assert.match(key, /^[a-z0-9-]+$/);
    assert.match(String(p.src), STORE_PHOTO, `${key}: photo must come from the store website`);
    assert.match(String(p.store), /^https:\/\/millyhomefurniture\.com\/[a-z0-9-]+\/$/, `${key}: needs its store page`);
    assert.ok(p.name && p.item, `${key}: needs the product name and item number`);
    if (p.library) assert.match(String(p.library), /^\/library\/[a-z-]+\/[a-z0-9-]+$/);
  }
});

test("every diagram a lesson can use is drawn", () => {
  for (const name of Object.keys(diagrams)) {
    assert.ok(drawn.includes(`"${name}":`), `diagram "${name}" isn't drawn in Diagrams.tsx`);
  }
});

test("quiz pictures are labeled Photo A, B, C, never by product name", () => {
  const visuals = read("src/visuals/Visuals.tsx");
  assert.match(visuals, /t\("Photo \{letter\}", \{ letter: String\.fromCharCode\(65 \+ i\) \}\)/);
});
