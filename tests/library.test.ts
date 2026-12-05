import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

// The Ashley Product Library's content files (content/library/ashley). Every product must come from an official
// ashleyfurniture.com product page, use Ashley's own photos, and point at care and warranty guides that exist.

const root = new URL("../content/library/ashley/", import.meta.url);
const library = JSON.parse(readFileSync(new URL("library.json", root), "utf8"));
const productFiles = readdirSync(new URL("products/", root)).filter((f) => f.endsWith(".json"));
const products = productFiles.map((f) => ({ file: f, ...JSON.parse(readFileSync(new URL(`products/${f}`, root), "utf8")) }));

const REQUIRED_CATEGORIES = [
  "Sofas and sectionals",
  "Recliners and power reclining furniture",
  "Bedroom furniture",
  "Beds and bed frames",
  "Mattresses",
  "Dining room furniture",
  "Living room furniture",
  "Accent chairs",
  "Coffee tables and end tables",
  "Dressers and nightstands",
  "Accessories and other merchandise",
];

test("the library covers every requested category, each with a guide and products", () => {
  assert.deepEqual(
    library.categories.map((c: { name: string }) => c.name),
    REQUIRED_CATEGORIES,
  );
  for (const c of library.categories) {
    assert.ok(existsSync(new URL(`categories/${c.id}.md`, root)), `missing guide for ${c.id}`);
    assert.ok(readFileSync(new URL(`categories/${c.id}.md`, root), "utf8").length > 600, `guide too short: ${c.id}`);
    assert.ok(c.products.length >= 2, `${c.id} needs products`);
    assert.ok(c.products.includes(c.cover), `${c.id} cover isn't one of its products`);
  }
  assert.ok(readFileSync(new URL("overview.md", root), "utf8").length > 2000);
});

test("every product file is listed exactly once, in its own category", () => {
  const listed = library.categories.flatMap((c: { id: string; products: string[] }) => c.products.map((id) => [c.id, id]));
  assert.equal(new Set(listed.map(([, id]: string[]) => id)).size, listed.length, "a product is listed twice");
  assert.equal(listed.length, products.length);
  for (const [categoryId, id] of listed) {
    const p = products.find((x) => x.id === id);
    assert.ok(p, `listed product has no file: ${id}`);
    assert.equal(p.category, categoryId, `${id} is filed under the wrong category`);
    assert.equal(p.file, `${id}.json`);
  }
});

test("products carry official Ashley information", () => {
  for (const p of products) {
    const where = p.id;
    for (const field of ["name", "itemNumber", "type", "summary", "teaching", "checked"]) {
      assert.ok(typeof p[field] === "string" && p[field].trim(), `${where}: missing ${field}`);
    }
    assert.match(p.source, /^https:\/\/www\.ashleyfurniture\.com\/p\//, `${where}: source must be an Ashley product page`);
    assert.match(p.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(p.images.length >= 2, `${where}: needs photos`);
    for (const src of [...p.images, p.dimensionImage, ...p.options.map((o: { swatch?: string }) => o.swatch)].filter(Boolean)) {
      assert.match(src, /^https:\/\/cdn\.ashley\.com\/assets\//, `${where}: photos must come from Ashley`);
    }
    assert.ok(p.dimensions.length >= 1, `${where}: needs dimensions`);
    assert.ok(p.options.length >= 1, `${where}: needs at least one option`);
    for (const o of p.options) assert.ok(o.name && o.itemNumber, `${where}: option needs a name and item number`);
    assert.ok(p.materials.length >= 1, `${where}: needs materials`);
    assert.ok(p.teaching.length >= 300, `${where}: the teaching section is too short`);
    assert.ok(library.warranty.types[p.warrantyType], `${where}: unknown warranty type ${p.warrantyType}`);
    for (const t of p.careTypes) assert.ok(library.care[t], `${where}: unknown care guide ${t}`);
    assert.ok(Array.isArray(p.notOnPage));
  }
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
});

test("the library never quotes Ashley store prices or promotions", () => {
  const text = [
    JSON.stringify(library),
    ...products.map((p) => JSON.stringify(p)),
    ...readdirSync(new URL("categories/", root)).map((f) => readFileSync(new URL(`categories/${f}`, root), "utf8")),
    readFileSync(new URL("overview.md", root), "utf8"),
  ].join("\n");
  assert.doesNotMatch(text, /\$\s?\d/, "found a dollar amount");
  assert.doesNotMatch(text, /Orange Rewards|Synchrony|price match guarantee/i);
});
