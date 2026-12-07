import { ChevronRight, ExternalLink, ImageOff, SearchX } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { overallSize, storeImage, type LibraryProduct } from "../../library/data";
import { cx } from "../ui";
import { t } from "../../i18n";

/** A photo from the store website's image server, with a plain fallback if it can't load. */
export function LibraryImage({
  src,
  alt,
  size = 800,
  className,
  eager = false,
}: {
  src: string;
  alt: string;
  size?: number;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={cx("flex flex-col items-center justify-center gap-2 bg-char-50 text-center text-xs text-muted", className)}>
        <ImageOff className="size-6" aria-hidden />
        <span>{t("Photo unavailable")}</span>
      </div>
    );
  }
  return (
    <img
      src={storeImage(src, size)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cx("bg-white object-contain", className)}
    />
  );
}

export function Breadcrumbs({ items }: { items: { to?: string; label: string }[] }) {
  return (
    <nav aria-label={t("Breadcrumb")} className="mb-5">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {item.to ? (
              <Link to={item.to} className="font-medium text-teal-700 hover:text-teal-900 hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-char-700">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ProductCard({ product }: { product: LibraryProduct }) {
  return (
    <li>
      <Link
        to={`/library/${product.category}/${product.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-[3px] border border-line bg-white transition-colors hover:border-teal-700"
      >
        <LibraryImage src={product.images[0]} alt={product.name} size={600} className="aspect-[4/3] w-full border-b border-line p-3" />
        <div className="flex flex-1 flex-col gap-1.5 p-4 sm:p-5">
          <p className="eyebrow text-gold-700">{product.type}</p>
          <h3 className="font-display text-[21px] leading-snug text-char-900 group-hover:text-teal-800">{product.name}</h3>
          <p className="text-sm text-muted">
            {t("Item")} <span className="font-semibold text-char-700">{product.itemNumber}</span>
            {product.brand && <> · {product.brand}</>}
          </p>
          {overallSize(product) && <p className="text-sm text-muted">{overallSize(product)}</p>}
          <p className="mt-1 text-sm leading-relaxed text-char-700">{product.summary}</p>
        </div>
      </Link>
    </li>
  );
}

export function SectionTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="title-rule mb-5 scroll-mt-24 font-display text-[26px] leading-tight text-char-900">
      {children}
    </h2>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-[15px] leading-relaxed text-char-800">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-teal-700" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function InfoTable({ head, rows }: { head?: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-[3px] border border-line">
      <table className="w-full text-left text-[15px]">
        {head && (
          <thead className="bg-char-50 text-char-900">
            <tr>
              {head.map((h) => (
                <th key={h} scope="col" className="px-3.5 py-2.5 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-line first:border-t-0">
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="w-2/5 px-3.5 py-2.5 align-top font-medium text-char-700">
                    {cell}
                  </th>
                ) : (
                  <td key={j} className="px-3.5 py-2.5 align-top text-char-900">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LibraryNotFound() {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-full border border-line bg-sand-100 text-char-700">
        <SearchX className="size-6" aria-hidden />
      </div>
      <h1 className="font-display text-2xl text-char-900">{t("That page isn't in the library")}</h1>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{t("It may have been renamed or removed.")}</p>
      <Link to="/library" className="caps-link mt-5">
        {t("Back to the Product Library")}
      </Link>
    </div>
  );
}

export function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900 hover:underline"
    >
      {children}
      <ExternalLink className="size-3.5" aria-hidden />
      <span className="sr-only">(opens the store website)</span>
    </a>
  );
}

/** Shown on Spanish pages whose text isn't translated yet (it's shown in English). */
export function UntranslatedNote() {
  return (
    <p className="mb-5 rounded-[3px] border border-gold-500/40 bg-gold-50 px-4 py-2.5 text-sm text-char-800">
      {t("This page isn't translated yet, so it's shown in English.")}
    </p>
  );
}
