import { ArrowLeft, ArrowRight, ClipboardList, GraduationCap } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Markdown } from "../../components/Markdown";
import {
  Breadcrumbs,
  BulletList,
  InfoTable,
  LibraryImage,
  LibraryNotFound,
  UntranslatedNote,
  SectionTitle,
  SourceLink,
} from "../../components/library/LibraryBits";
import { cx } from "../../components/ui";
import { Narrated } from "../../narration/Narrated";
import {
  findProduct,
  formatChecked,
  overallSize,
  productWeight,
  storeImage,
  type LibraryProduct,
} from "../../library/data";
import { t } from "../../i18n";

function Gallery({ product }: { product: LibraryProduct }) {
  const [active, setActive] = useState(0);
  const images = product.images;
  return (
    <div>
      <LibraryImage
        key={images[active]}
        src={images[active]}
        alt={t("{name}, photo {n} of {total}", { name: product.name, n: active + 1, total: images.length })}
        size={1000}
        eager
        className="aspect-square w-full rounded-[3px] border border-line p-4"
      />
      {images.length > 1 && (
        <ul className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1" aria-label={t("Photos")}>
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={t("Show photo {n}", { n: i + 1 })}
                aria-current={i === active}
                className={cx(
                  "block size-16 overflow-hidden rounded-[3px] border bg-white p-1 sm:size-[4.5rem]",
                  i === active ? "border-teal-700 ring-1 ring-teal-700" : "border-line hover:border-char-400",
                )}
              >
                <img
                  src={storeImage(src, 160)}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="size-full object-contain"
                  onError={(e) => (e.currentTarget.style.visibility = "hidden")}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line pt-9">
      <SectionTitle id={id}>{title}</SectionTitle>
      {children}
    </section>
  );
}

function FromPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[3px] border border-gold-500/40 bg-gold-50 p-4 sm:p-5">
      <h3 className="text-[17px] font-semibold text-char-900">{title}</h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export default function LibraryProduct() {
  const { category: categoryId, productId } = useParams();
  const found = findProduct(categoryId, productId);
  if (!found) return <LibraryNotFound />;
  const { category, product, previous, next } = found;

  const specRows: [string, string][] = [
    [t("Item number"), product.itemNumber],
    [t("Brand"), product.brand ?? t("Not listed on the store page")],
    ...product.specs,
  ];
  const hasBuild = product.materials.length + product.construction.length > 0;
  const contents = [
    ["selling", t("What you're selling")],
    ["specs", t("Specifications")],
    ...(product.options.length ? [["options", t("Options")]] : []),
    ...(product.pieces.length ? [["pieces", t("Pieces")]] : []),
    ...(product.dimensions.length ? [["dimensions", t("Dimensions")]] : []),
    ...(hasBuild ? [["build", t("Materials and construction")]] : []),
    ...(product.features.length ? [["features", t("Features")]] : []),
    ["care", t("Care and warranty")],
  ];

  return (
    <div className="fade-in">
      <Breadcrumbs
        items={[
          { to: "/library", label: t("Product Library") },
          { to: `/library/${category.id}`, label: category.name },
          { label: product.name },
        ]}
      />
      {!product.translated && <UntranslatedNote />}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
        <Gallery key={product.id} product={product} />
        <div>
          <p className="eyebrow text-gold-700">{product.type}</p>
          <h1 className="title-rule mt-2 font-display text-[32px] leading-tight text-char-900 sm:text-[38px]">
            {product.name}
          </h1>
          <p className="mt-5 leading-relaxed text-char-700">{product.summary}</p>
          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] border border-line bg-line">
            {[
              [t("Item number"), product.itemNumber],
              [t("Brand"), product.brand ?? t("Not listed")],
              [t("Overall size"), overallSize(product) || t("Not listed")],
              [t("Weight"), productWeight(product) || t("Not listed")],
            ].map(([label, value]) => (
              <div key={label} className="bg-white p-3.5">
                <dt className="eyebrow text-muted">{label}</dt>
                <dd className="mt-1 text-[15px] font-semibold text-char-900">{value}</dd>
              </div>
            ))}
          </dl>
          <nav aria-label={t("On this page")} className="mt-6">
            <p className="eyebrow mb-2 text-muted">{t("On this page")}</p>
            <ul className="flex flex-wrap gap-2 text-sm font-semibold">
              {contents.map(([href, label]) => (
                <li key={href}>
                  <a
                    href={`#${href}`}
                    className="block rounded-full border border-line bg-white px-3 py-1.5 text-char-700 hover:border-teal-700 hover:text-teal-800"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <Narrated title={product.name} label="product" className="mt-12 max-w-3xl">
        <div className="space-y-10">
          <section
            aria-labelledby="selling"
            className="rounded-[3px] border-l-[3px] border-teal-700 bg-teal-50/60 px-5 py-6 sm:px-7"
          >
            <h2 id="selling" className="flex scroll-mt-24 items-center gap-2.5 font-display text-[26px] text-char-900">
              <GraduationCap className="size-6 text-teal-700" aria-hidden /> {t("What you're selling")}
            </h2>
            <div className="mt-4 text-[16px] leading-relaxed text-char-800">
              <Markdown source={product.teaching} />
            </div>
          </section>

          <Section id="specs" title={t("Specifications")}>
            <InfoTable rows={specRows.map(([label, value]) => [label, value])} />
          </Section>

          {product.options.length > 0 && (
            <Section id="options" title={t("Options")}>
              <p className="mb-4 text-[15px] leading-relaxed text-char-700">
                {t("The choices the store page offers for this product.")}
              </p>
              <BulletList items={product.options} />
            </Section>
          )}

          {product.pieces.length > 0 && (
            <Section id="pieces" title={t("Pieces")}>
              <InfoTable
                head={[t("Piece"), t("Size")]}
                rows={product.pieces.map((p) => [
                  <>
                    {p.name}
                    {p.itemNumber && <span className="block text-sm text-muted">{t("Item {n}", { n: p.itemNumber })}</span>}
                  </>,
                  p.dimensions ?? t("Not listed"),
                ])}
              />
            </Section>
          )}

          {product.dimensions.length > 0 && (
            <Section id="dimensions" title={t("Dimensions")}>
              <InfoTable rows={product.dimensions.map(([label, value]) => [label, value])} />
            </Section>
          )}

          {hasBuild && (
            <Section id="build" title={t("Materials and construction")}>
              <div className="grid gap-7">
                {[
                  [t("Materials"), product.materials],
                  [t("Construction"), product.construction],
                ]
                  .filter(([, items]) => (items as string[]).length > 0)
                  .map(([title, items]) => (
                    <div key={title as string}>
                      <h3 className="mb-3 text-[17px] font-semibold text-char-900">{title as string}</h3>
                      <BulletList items={items as string[]} />
                    </div>
                  ))}
              </div>
            </Section>
          )}

          {product.features.length > 0 && (
            <Section id="features" title={t("Features")}>
              <BulletList items={product.features} />
            </Section>
          )}

          <Section id="care" title={t("Care and warranty")}>
            <div className="space-y-4">
              {product.care.length > 0 ? (
                <FromPage title={t("Care, from the store page")}>
                  <BulletList items={product.care} />
                </FromPage>
              ) : (
                <p className="leading-relaxed text-char-700">
                  {t("The store page doesn't give care instructions. Check the product's tag.")}
                </p>
              )}
              {product.warranty ? (
                <FromPage title={t("Warranty, from the store page")}>
                  <p className="leading-relaxed text-char-900">{product.warranty}</p>
                </FromPage>
              ) : (
                <p className="leading-relaxed text-char-700">
                  {t("The store page doesn't list a warranty. Check the tag or ask your manager before you quote one.")}
                </p>
              )}
              <p className="text-sm leading-relaxed text-muted">
                {t("Protection plans the store sells are separate from any manufacturer's warranty.")}
              </p>
            </div>
          </Section>

          {product.notOnPage.length > 0 && (
            <section aria-labelledby="not-listed" className="rounded-[3px] border border-line bg-char-50 p-5 sm:p-6">
              <h2 id="not-listed" className="flex items-center gap-2.5 text-lg font-semibold text-char-900">
                <ClipboardList className="size-5 text-gold-700" aria-hidden /> {t("Not on the store page")}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-char-700">
                {t("The website doesn't give these details. Check the product's tag or ask your manager. Don't guess.")}
              </p>
              <div className="mt-4">
                <BulletList items={product.notOnPage} />
              </div>
            </section>
          )}

          <footer
            data-narrate="skip"
            className="space-y-2 border-t border-line pt-6 text-sm leading-relaxed text-muted"
          >
            <p>
              {t("Source: this product's page on the store website, checked {date}. Prices aren't included; check the tag or the point-of-sale system.", { date: formatChecked(product.checked) })}
            </p>
            <SourceLink href={product.source}>{t("View on millyhomefurniture.com")}</SourceLink>
          </footer>

          <nav aria-label={t("More in this category")} className="grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
            {previous ? (
              <Link
                to={`/library/${category.id}/${previous.id}`}
                className="group rounded-[3px] border border-line bg-white p-4 hover:border-teal-700"
              >
                <span className="eyebrow flex items-center gap-1.5 text-muted">
                  <ArrowLeft className="size-3.5" aria-hidden /> {t("Previous")}
                </span>
                <span className="mt-1 block font-semibold text-char-900 group-hover:text-teal-800">
                  {previous.name}
                </span>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next ? (
              <Link
                to={`/library/${category.id}/${next.id}`}
                className="group rounded-[3px] border border-line bg-white p-4 text-right hover:border-teal-700"
              >
                <span className="eyebrow flex items-center justify-end gap-1.5 text-muted">
                  {t("Next")} <ArrowRight className="size-3.5" aria-hidden />
                </span>
                <span className="mt-1 block font-semibold text-char-900 group-hover:text-teal-800">{next.name}</span>
              </Link>
            ) : (
              <Link
                to={`/library/${category.id}`}
                className="group rounded-[3px] border border-line bg-white p-4 text-right hover:border-teal-700"
              >
                <span className="eyebrow flex items-center justify-end gap-1.5 text-muted">
                  {t("Back to")} <ArrowRight className="size-3.5" aria-hidden />
                </span>
                <span className="mt-1 block font-semibold text-char-900 group-hover:text-teal-800">
                  {category.name}
                </span>
              </Link>
            )}
          </nav>
        </div>
      </Narrated>
    </div>
  );
}
