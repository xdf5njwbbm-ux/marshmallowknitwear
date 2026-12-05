// The Ashley Product Library: official product information from ashleyfurniture.com, kept as content files in
// content/library/ashley/ (one JSON file per product, a Markdown guide per category). It's bundled with the
// library pages only, so the rest of the app doesn't download it.

export type LibraryOption = { name: string; itemNumber: string; swatch?: string };
export type LibraryPiece = { name: string; itemNumber?: string; quantity?: number; dimensions?: string };

export type LibraryProduct = {
  id: string;
  category: string;
  name: string;
  itemNumber: string;
  type: string;
  source: string;
  checked: string;
  summary: string;
  images: string[];
  dimensionImage?: string;
  options: LibraryOption[];
  dimensions: [string, string][];
  weight?: string;
  materials: string[];
  construction: string[];
  comfort: string[];
  features: string[];
  pieces: LibraryPiece[];
  assembly?: string;
  careTypes: string[];
  careNotes: string[];
  warrantyType: string;
  warrantyNote?: string;
  teaching: string;
  notOnPage: string[];
};

export type CareGuide = { title: string; intro: string; items: string[] };
export type WarrantyType = { title: string; rows: [string, string, string][]; notes?: string[] };

type LibraryFile = {
  checked: string;
  sources: { warranty: string; care: string; home: string };
  categories: { id: string; name: string; summary: string; cover: string; products: string[] }[];
  warranty: { general: string[]; types: Record<string, WarrantyType> };
  care: Record<string, CareGuide>;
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
  import.meta.glob<LibraryFile>("../../content/library/ashley/library.json", { eager: true, import: "default" }),
)[0];

const productFiles = import.meta.glob<LibraryProduct>("../../content/library/ashley/products/*.json", {
  eager: true,
  import: "default",
});

const guideFiles = import.meta.glob<string>("../../content/library/ashley/categories/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

export const overview = Object.values(
  import.meta.glob<string>("../../content/library/ashley/overview.md", { eager: true, query: "?raw", import: "default" }),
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
export const checkedOn = libraryFile.checked;
export const sources = libraryFile.sources;
export const warranty = libraryFile.warranty;
export const careGuides = libraryFile.care;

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

/** Ashley's image server resizes on request; ask for a size that fits where the photo is shown. */
export function ashleyImage(src: string, size: number) {
  const base = src.split("?")[0];
  return `${base}?width=${size}&height=${size}&fit=bounds&quality=85&format=auto`;
}

/** The first overall dimension, for cards and quick facts. */
export function overallSize(product: LibraryProduct) {
  return product.dimensions[0]?.[1] ?? "";
}

export function formatChecked(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}
