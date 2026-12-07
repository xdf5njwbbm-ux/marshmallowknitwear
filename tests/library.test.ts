import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

// The Product Library's content files (content/library/store). Every product must come from its page on the store's
// own website (millyhomefurniture.com), use the website's photos, and never quote prices or promotions.

const root = new URL("../content/library/store/", import.meta.url);
const library = JSON.parse(readFileSync(new URL("library.json", root), "utf8"));
const productFiles = readdirSync(new URL("products/", root)).filter((f) => f.endsWith(".json"));
const products = productFiles.map((f) => ({ file: f, ...JSON.parse(readFileSync(new URL(`products/${f}`, root), "utf8")) }));

const CATEGORIES = [
  "Sofas and loveseats",
  "Sectionals",
  "Recliners, lift chairs and massage chairs",
  "Accent chairs and ottomans",
  "Coffee tables and TV stands",
  "Beds and bedroom sets",
  "Dressers, chests and nightstands",
  "Youth, bunk and loft beds",
  "Dining",
  "Mattresses and adjustable bases",
  "Home office",
  "Outdoor",
];

const STORE_PAGE = /^https:\/\/millyhomefurniture\.com\/[a-z0-9-]+\/$/;
const STORE_PHOTO = /^https:\/\/cdn11\.bigcommerce\.com\/s-9q5n7wn3rf\/images\/stencil\/1280x1280\/products\/\d+\/\d+\/[^/?]+\?c=1$/;

test("the library covers every category, each with a guide and 6 to 8 products", () => {
  assert.deepEqual(
    library.categories.map((c: { name: string }) => c.name),
    CATEGORIES,
  );
  for (const c of library.categories) {
    assert.ok(existsSync(new URL(`categories/${c.id}.md`, root)), `missing guide for ${c.id}`);
    assert.ok(readFileSync(new URL(`categories/${c.id}.md`, root), "utf8").length > 600, `guide too short: ${c.id}`);
    assert.ok(c.products.length >= 6 && c.products.length <= 8, `${c.id} should have 6 to 8 products`);
    assert.ok(c.products.includes(c.cover), `${c.id} cover isn't one of its products`);
  }
  assert.equal(readdirSync(new URL("categories/", root)).length, CATEGORIES.length, "a guide has no category");
  assert.ok(readFileSync(new URL("overview.md", root), "utf8").length > 2000);
  assert.match(library.source.url, /^https:\/\/millyhomefurniture\.com\/$/);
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

test("products carry the store website's information and photos", () => {
  for (const p of products) {
    const where = p.id;
    for (const field of ["name", "itemNumber", "type", "summary", "teaching", "checked"]) {
      assert.ok(typeof p[field] === "string" && p[field].trim(), `${where}: missing ${field}`);
    }
    if ("brand" in p) assert.ok(typeof p.brand === "string" && p.brand.trim(), `${where}: empty brand`);
    assert.match(p.source, STORE_PAGE, `${where}: source must be a store product page`);
    assert.match(p.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(p.images.length >= 1 && p.images.length <= 8, `${where}: needs 1 to 8 photos`);
    assert.equal(new Set(p.images).size, p.images.length, `${where}: repeated photo`);
    for (const src of p.images) assert.match(src, STORE_PHOTO, `${where}: photos must come from the store website`);
    for (const list of ["options", "materials", "construction", "features", "care", "notOnPage"]) {
      assert.ok(Array.isArray(p[list]) && p[list].every((x: unknown) => typeof x === "string" && x.trim()), `${where}: bad ${list}`);
    }
    for (const rows of [p.specs, p.dimensions]) {
      assert.ok(rows.every((r: unknown[]) => r.length === 2 && r.every((x) => typeof x === "string" && x.trim())), `${where}: bad rows`);
    }
    for (const piece of p.pieces) assert.ok(piece.name, `${where}: piece needs a name`);
    assert.ok(p.materials.length + p.features.length >= 1, `${where}: needs materials or features`);
    assert.ok(p.teaching.length >= 300, `${where}: the teaching section is too short`);
  }
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
});

test("the library never quotes prices or promotions", () => {
  const text = [
    JSON.stringify(library),
    ...products.map((p) => JSON.stringify(p)),
    ...readdirSync(new URL("categories/", root)).map((f) => readFileSync(new URL(`categories/${f}`, root), "utf8")),
    readFileSync(new URL("overview.md", root), "utf8"),
  ].join("\n");
  assert.doesNotMatch(text, /\$\s?\d/, "found a dollar amount");
  assert.doesNotMatch(text, /hot buy|black friday|% off|financing|free delivery|on clearance|clearance (sale|price)/i, "found a promotion");
});
