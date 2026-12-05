import { ArrowLeft, ArrowRight, ClipboardList, GraduationCap } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Markdown } from "../../components/Markdown";
import { Breadcrumbs, BulletList, InfoTable, LibraryImage, LibraryNotFound, SectionTitle } from "../../components/library/LibraryBits";
import { CareGuide, SourceLink, WarrantyTable, WarrantyTerms } from "../../components/library/WarrantyCare";
import { cx } from "../../components/ui";
import { ashleyImage, findProduct, formatChecked, overallSize, type LibraryProduct } from "../../library/data";


function Gallery({ product }: { product: LibraryProduct }) {
  const [active, setActive] = useState(0);
  const images = product.images;
  return (
    <div>
      <LibraryImage
        key={images[active]}
        src={images[active]}
        alt={`${product.name}, photo ${active + 1} of ${images.length}`}
        size={1000}
        eager
        className="aspect-square w-full rounded-[3px] border border-line p-4"
      />
      {images.length > 1 && (
        <ul className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Photos">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
                className={cx(
                  "block size-16 overflow-hidden rounded-[3px] border bg-white p-1 sm:size-[4.5rem]",
                  i === active ? "border-teal-700 ring-1 ring-teal-700" : "border-line hover:border-char-400",
                )}
              >
                <img
                  src={ashleyImage(src, 160)}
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

function Swatch({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span className="size-9 shrink-0 rounded-full border border-line bg-char-50" aria-hidden />;
  return (
    <img
      src={ashleyImage(src, 96)}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="size-9 shrink-0 rounded-full border border-line object-cover"
    />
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

export default function LibraryProduct() {
  const { category: categoryId, productId } = useParams();
  const found = findProduct(categoryId, productId);
  if (!found) return <LibraryNotFound />;
  const { category, product, previous, next } = found;

  const specRows: [string, string][] = [
    ...(product.weight ? [["Weight", product.weight] as [string, string]] : []),
    ...(product.assembly ? [["Assembly", product.assembly] as [string, string]] : []),
  ];
  const contents = [
    ["selling", "What you're selling"],
    ...(product.options.length ? [["options", "Colors and options"]] : []),
    ...(product.pieces.length ? [["pieces", "Pieces"]] : []),
    ["dimensions", "Dimensions"],
    ["build", "Materials and construction"],
    ...(product.features.length ? [["features", "Features"]] : []),
    ["care", "Care"],
    ["warranty", "Warranty"],
  ];

  return (
    <div className="fade-in">
      <Breadcrumbs
        items={[
          { to: "/library", label: "Ashley Library" },
          { to: `/library/${category.id}`, label: category.name },
          { label: product.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
        <Gallery key={product.id} product={product} />
        <div>
          <p className="eyebrow text-gold-700">{product.type}</p>
          <h1 className="title-rule mt-2 font-display text-[32px] leading-tight text-char-900 sm:text-[38px]">{product.name}</h1>
          <p className="mt-5 leading-relaxed text-char-700">{product.summary}</p>
          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] border border-line bg-line">
            {[
              ["Item number", product.itemNumber],
              ["Overall size", overallSize(product)],
              ["Options", product.options.length ? `${product.options.length}` : "One"],
              ["Weight", product.weight ?? "Not listed"],
            ].map(([label, value]) => (
              <div key={label} className="bg-white p-3.5">
                <dt className="eyebrow text-muted">{label}</dt>
                <dd className="mt-1 text-[15px] font-semibold text-char-900">{value}</dd>
              </div>
            ))}
          </dl>
          <nav aria-label="On this page" className="mt-6">
            <p className="eyebrow mb-2 text-muted">On this page</p>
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

      <div className="mt-12 max-w-3xl space-y-10">
        <section aria-labelledby="selling" className="rounded-[3px] border-l-[3px] border-teal-700 bg-teal-50/60 px-5 py-6 sm:px-7">
          <h2 id="selling" className="flex scroll-mt-24 items-center gap-2.5 font-display text-[26px] text-char-900">
            <GraduationCap className="size-6 text-teal-700" aria-hidden /> What you're selling
          </h2>
          <div className="mt-4 text-[16px] leading-relaxed text-char-800">
            <Markdown source={product.teaching} />
          </div>
        </section>

        {product.options.length > 0 && (
          <Section id="options" title="Colors and options">
            <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
              {product.options.map((o) => (
                <li key={o.itemNumber + o.name} className="flex items-center gap-3.5 px-4 py-3">
                  <Swatch src={o.swatch} />
                  <div className="min-w-0">
                    <p className="font-semibold text-char-900">{o.name}</p>
                    <p className="text-sm text-muted">Item {o.itemNumber}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {product.pieces.length > 0 && (
          <Section id="pieces" title="Pieces and configuration">
            <InfoTable
              head={["Piece", "Size"]}
              rows={product.pieces.map((p) => [
                <>
                  {p.quantity && p.quantity > 1 ? `${p.quantity} × ` : ""}
                  {p.name}
                  {p.itemNumber && <span className="block text-sm text-muted">Item {p.itemNumber}</span>}
                </>,
                p.dimensions ?? "See dimensions",
              ])}
            />
          </Section>
        )}

        <Section id="dimensions" title="Dimensions">
          <InfoTable rows={[...product.dimensions, ...specRows].map(([label, value]) => [label, value])} />
          {product.dimensionImage && (
            <figure className="mt-5">
              <LibraryImage
                src={product.dimensionImage}
                alt={`Dimension drawing for the ${product.name}`}
                size={1000}
                className="w-full rounded-[3px] border border-line p-3"
              />
              <figcaption className="mt-2 text-sm text-muted">Ashley's dimension drawing</figcaption>
            </figure>
          )}
        </Section>

        <Section id="build" title="Materials and construction">
          <div className="grid gap-7">
            {[
              ["Materials and upholstery", product.materials],
              ["Frame and construction", product.construction],
              [category.id === "mattresses" ? "Layers and comfort" : "Cushions and comfort", product.comfort],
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

        {product.features.length > 0 && (
          <Section id="features" title="Features and technology">
            <BulletList items={product.features} />
          </Section>
        )}

        <Section id="care" title="Care">
          <div className="space-y-4">
            {product.careNotes.length > 0 && (
              <div className="rounded-[3px] border border-gold-500/40 bg-gold-50 p-4 sm:p-5">
                <h3 className="text-[17px] font-semibold text-char-900">From this product's page</h3>
                <div className="mt-3">
                  <BulletList items={product.careNotes} />
                </div>
              </div>
            )}
            {product.careTypes.map((t) => (
              <CareGuide key={t} id={t} />
            ))}
            {product.careTypes.length === 0 && product.careNotes.length === 0 && (
              <p className="leading-relaxed text-char-700">Ashley doesn't list care instructions for this product. Check its tag.</p>
            )}
          </div>
        </Section>

        <Section id="warranty" title="Warranty">
          <div className="space-y-7">
            {product.warrantyNote && (
              <p className="rounded-[3px] border border-gold-500/40 bg-gold-50 p-4 leading-relaxed text-char-900">
                <span className="font-semibold">From this product's page:</span> {product.warrantyNote}
              </p>
            )}
            <WarrantyTable type={product.warrantyType} />
            <WarrantyTerms />
          </div>
        </Section>

        {product.notOnPage.length > 0 && (
          <section aria-labelledby="not-listed" className="rounded-[3px] border border-line bg-char-50 p-5 sm:p-6">
            <h2 id="not-listed" className="flex items-center gap-2.5 text-lg font-semibold text-char-900">
              <ClipboardList className="size-5 text-gold-700" aria-hidden /> Not listed by Ashley
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-char-700">
              Ashley's page doesn't give these details. Check the product's tag or ask your manager. Don't guess.
            </p>
            <div className="mt-4">
              <BulletList items={product.notOnPage} />
            </div>
          </section>
        )}

        <footer className="space-y-2 border-t border-line pt-6 text-sm leading-relaxed text-muted">
          <p>
            Source: Ashley's official product page, checked {formatChecked(product.checked)}. Photos and specifications
            belong to Ashley Furniture Industries.
          </p>
          <SourceLink href={product.source}>View on ashleyfurniture.com</SourceLink>
        </footer>

        <nav aria-label="More in this category" className="grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {previous ? (
            <Link to={`/library/${category.id}/${previous.id}`} className="group rounded-[3px] border border-line bg-white p-4 hover:border-teal-700">
              <span className="eyebrow flex items-center gap-1.5 text-muted">
                <ArrowLeft className="size-3.5" aria-hidden /> Previous
              </span>
              <span className="mt-1 block font-semibold text-char-900 group-hover:text-teal-800">{previous.name}</span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next ? (
            <Link to={`/library/${category.id}/${next.id}`} className="group rounded-[3px] border border-line bg-white p-4 text-right hover:border-teal-700">
              <span className="eyebrow flex items-center justify-end gap-1.5 text-muted">
                Next <ArrowRight className="size-3.5" aria-hidden />
              </span>
              <span className="mt-1 block font-semibold text-char-900 group-hover:text-teal-800">{next.name}</span>
            </Link>
          ) : (
            <Link to={`/library/${category.id}`} className="group rounded-[3px] border border-line bg-white p-4 text-right hover:border-teal-700">
              <span className="eyebrow flex items-center justify-end gap-1.5 text-muted">
                Back to <ArrowRight className="size-3.5" aria-hidden />
              </span>
              <span className="mt-1 block font-semibold text-char-900 group-hover:text-teal-800">{category.name}</span>
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
