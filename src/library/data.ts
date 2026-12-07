// The Product Library: the furniture on the store's own website (millyhomefurniture.com), with the site's photos,
// item numbers, specifications and descriptions, kept as content files in content/library/store/ (one JSON file per
// product, a Markdown guide per category). No prices: they change, so staff check the tag or the POS. It's bundled
// with the library pages only, so the rest of the app doesn't download it.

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

export const overview = Object.values(
  import.meta.glob<string>("../../content/library/store/overview.md", { eager: true, query: "?raw", import: "default" }),
)[0];

const productsById = new Map(Object.values(productFiles).map((p) => [p.id, p]));

const guideFor = (id: string) =>
  Object.entries(guideFiles).find(([path]) => path.endsWith(`/categories/${id}.md`))?.[1] ?? "";

export const categories: LibraryCategory[] = libraryFile.categories.map((c) => {
  const products = c.products.map((id) => productsById.get(id)).filter((p): p is LibraryProduct => Boolean(p));
  return {
    id: c.id,
    name: c.name,
    summary: c.summary,
    guide: guideFor(c.id),
    cover: productsById.get(c.cover) ?? products[0],
    products,
  };
});

export const productCount = categories.reduce((n, c) => n + c.products.length, 0);
export const brandCount = new Set(categories.flatMap((c) => c.products.map((p) => p.brand).filter(Boolean))).size;
export const checkedOn = libraryFile.checked;
export const storeSite = libraryFile.source;

export const findCategory = (id: string | undefined) => categories.find((c) => c.id === id);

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

const findDimension = (product: LibraryProduct, pattern: RegExp) =>
  product.dimensions.find(([label]) => pattern.test(label))?.[1] ?? "";

/** The overall size, for cards and quick facts. Empty when the store page doesn't list one. */
export function overallSize(product: LibraryProduct) {
  return findDimension(product, /overall|^(table|queen|sofa)$/i);
}

export function productWeight(product: LibraryProduct) {
  return findDimension(product, /^weight$/i);
}

export function formatChecked(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}
