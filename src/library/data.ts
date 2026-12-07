// The Product Library: the furniture on the store's own website (millyhomefurniture.com), with the site's photos,
// item numbers, specifications and descriptions, kept as content files in content/library/store/ (one JSON file per
// product, a Markdown guide per category). No prices: they change, so staff check the tag or the POS. It's bundled
// with the library pages only, so the rest of the app doesn't download it.

import { getLanguage, intlLocale, type Language } from "../i18n";

export type LibraryPiece = { name: string; itemNumber?: string; dimensions?: string };

export type LibraryProduct = {
  id: string;
  category: string;
  name: string;
  brand?: string;
  itemNumber: string;
  type: string;
  source: string;
  checked: string;
  summary: string;
  images: string[];
  specs: [string, string][];
  options: string[];
  pieces: LibraryPiece[];
  dimensions: [string, string][];
  materials: string[];
  construction: string[];
  features: string[];
  care: string[];
  warranty?: string;
  teaching: string;
  notOnPage: string[];
  /** False when this product has no Spanish yet and a Spanish reader sees the English. */
  translated?: boolean;
};

type LibraryFile = {
  name: string;
  checked: string;
  source: { name: string; url: string };
  categories: { id: string; name: string; summary: string; cover: string; products: string[] }[];
};

export type LibraryCategory = {
  id: string;
  name: string;
  summary: string;
  guide: string;
  cover: LibraryProduct;
  products: LibraryProduct[];
};

const libraryFile = Object.values(
  import.meta.glob<LibraryFile>("../../content/library/store/library.json", { eager: true, import: "default" }),
)[0];

const productFiles = import.meta.glob<LibraryProduct>("../../content/library/store/products/*.json", {
  eager: true,
  import: "default",
});

const guideFiles = import.meta.glob<string>("../../content/library/store/categories/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

const overviewEn = Object.values(
  import.meta.glob<string>("../../content/library/store/overview.md", { eager: true, query: "?raw", import: "default" }),
)[0];

// Spanish: the same files under content/library/store/es/, holding only the translated text. Product names, brands,
// item numbers, photos and measurements come from the English files. Anything without Spanish yet shows in English
// and is marked (translated: false) so the page can say so.
type LibraryFileEs = { categories: { id: string; name: string; summary: string }[] };
type ProductEs = Partial<
  Pick<
    LibraryProduct,
    "type" | "summary" | "specs" | "options" | "pieces" | "dimensions" | "materials" | "construction" | "features" | "care" | "warranty" | "teaching" | "notOnPage"
  >
> & { id: string };

const libraryFileEs = Object.values(
  import.meta.glob<LibraryFileEs>("../../content/library/store/es/library.json", { eager: true, import: "default" }),
)[0];
const productFilesEs = import.meta.glob<ProductEs>("../../content/library/store/es/products/*.json", {
  eager: true,
  import: "default",
});
const guideFilesEs = import.meta.glob<string>("../../content/library/store/es/categories/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});
const overviewEs = Object.values(
  import.meta.glob<string>("../../content/library/store/es/overview.md", { eager: true, query: "?raw", import: "default" }),
)[0];

const productsById = new Map(Object.values(productFiles).map((p) => [p.id, p]));
const productsEsById = new Map(Object.values(productFilesEs).map((p) => [p.id, p]));

const guideFrom = (files: Record<string, string>, id: string) =>
  Object.entries(files).find(([path]) => path.endsWith(`/categories/${id}.md`))?.[1];

export type Localized<T> = T & { translated: boolean };

function localize(product: LibraryProduct, lang: Language): Localized<LibraryProduct> {
  if (lang === "en") return { ...product, translated: true };
  const es = productsEsById.get(product.id);
  return es ? { ...product, ...es, id: product.id, translated: true } : { ...product, translated: false };
}

function build(lang: Language): Localized<LibraryCategory>[] {
  return libraryFile.categories.map((c) => {
    const es = lang === "es" ? libraryFileEs?.categories.find((x) => x.id === c.id) : undefined;
    const guide = lang === "es" ? guideFrom(guideFilesEs, c.id) : undefined;
    const products = c.products
      .map((id) => productsById.get(id))
      .filter((p): p is LibraryProduct => Boolean(p))
      .map((p) => localize(p, lang));
    return {
      id: c.id,
      name: es?.name ?? c.name,
      summary: es?.summary ?? c.summary,
      guide: guide ?? guideFrom(guideFiles, c.id) ?? "",
      cover: products.find((p) => p.id === c.cover) ?? products[0],
      products,
      translated: lang === "en" || Boolean(es && guide),
    };
  });
}

const built = new Map<Language, Localized<LibraryCategory>[]>();
/** The library in the reader's language. */
export function getCategories(lang: Language = getLanguage()): Localized<LibraryCategory>[] {
  let c = built.get(lang);
  if (!c) built.set(lang, (c = build(lang)));
  return c;
}

export function getOverview(lang: Language = getLanguage()): { text: string; translated: boolean } {
  return lang === "es" && overviewEs ? { text: overviewEs, translated: true } : { text: overviewEn, translated: lang === "en" };
}

export const productCount = getCategories("en").reduce((n, c) => n + c.products.length, 0);
export const brandCount = new Set(getCategories("en").flatMap((c) => c.products.map((p) => p.brand).filter(Boolean))).size;
export const checkedOn = libraryFile.checked;
export const storeSite = libraryFile.source;

/** Everything in the library that has no Spanish yet (for the translation report and tests). */
export function untranslated(): string[] {
  const out: string[] = [];
  if (!overviewEs) out.push("overview");
  for (const c of libraryFile.categories) {
    if (!libraryFileEs?.categories.some((x) => x.id === c.id)) out.push(`category name: ${c.id}`);
    if (!guideFrom(guideFilesEs, c.id)) out.push(`category guide: ${c.id}`);
    for (const id of c.products) if (!productsEsById.has(id)) out.push(`product: ${id}`);
  }
  return out;
}

export const findCategory = (id: string | undefined) => getCategories().find((c) => c.id === id);

export function findProduct(categoryId: string | undefined, productId: string | undefined) {
  const category = findCategory(categoryId);
  const index = category?.products.findIndex((p) => p.id === productId) ?? -1;
  if (!category || index < 0) return null;
  return {
    category,
    product: category.products[index],
    previous: category.products[index - 1],
    next: category.products[index + 1],
  };
}

/** The store's image CDN resizes on request: ask for a size that fits where the photo is shown. */
export function storeImage(src: string, size: number) {
  return src.replace(/\/images\/stencil\/[^/]+\//, `/images/stencil/${size}x${size}/`);
}

// Looked up in the English labels, which are the same in every language's file.
const findDimension = (product: LibraryProduct, pattern: RegExp) =>
  (productsById.get(product.id) ?? product).dimensions.find(([label]) => pattern.test(label))?.[1] ?? "";

/** The overall size, for cards and quick facts. Empty when the store page doesn't list one. */
export function overallSize(product: LibraryProduct) {
  return findDimension(product, /overall|^(table|queen|sofa)$/i);
}

export function productWeight(product: LibraryProduct) {
  return findDimension(product, /^weight$/i);
}

export function formatChecked(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(intlLocale(), { month: "long", day: "numeric", year: "numeric" });
}
