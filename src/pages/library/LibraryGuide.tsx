import { Markdown } from "../../components/Markdown";
import { Breadcrumbs, SectionTitle } from "../../components/library/LibraryBits";
import { CareGuide, SourceLink, WarrantyTable, WarrantyTerms } from "../../components/library/WarrantyCare";
import { careGuides, overview, sources, warranty } from "../../library/data";

export default function LibraryGuide() {
  return (
    <div className="fade-in">
      <Breadcrumbs items={[{ to: "/library", label: "Ashley Library" }, { label: "How to read Ashley products" }]} />
      <header className="mb-8">
        <p className="eyebrow text-gold-700">Start here</p>
        <h1 className="title-rule mt-2 font-display text-[34px] leading-tight text-char-900 sm:text-[40px]">
          How to read Ashley products
        </h1>
      </header>

      <nav aria-label="On this page" className="-mx-4 mb-9 overflow-x-auto px-4">
        <ul className="flex gap-2 text-sm font-semibold whitespace-nowrap">
          {[
            ["#basics", "Item numbers and tags"],
            ["#warranty", "Ashley's warranty"],
            ["#care", "Care and cleaning"],
          ].map(([href, label]) => (
            <li key={href}>
              <a href={href} className="block rounded-full border border-line bg-white px-3.5 py-1.5 text-char-700 hover:border-teal-700 hover:text-teal-800">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <article id="basics" className="max-w-3xl scroll-mt-24 text-[16px] leading-relaxed text-char-800">
        <Markdown source={overview} />
      </article>

      <section className="mt-14 max-w-3xl space-y-7" aria-labelledby="warranty">
        <SectionTitle id="warranty">Ashley's warranty</SectionTitle>
        <p className="leading-relaxed text-char-700">
          Ashley's limited warranty depends on the product type. Each product page in this library shows the table that
          applies to it. Protection plans the store offers are separate from Ashley's warranty.
        </p>
        <WarrantyTerms />
        {Object.keys(warranty.types).map((type) => (
          <WarrantyTable key={type} type={type} />
        ))}
      </section>

      <section className="mt-14 max-w-3xl space-y-5" aria-labelledby="care">
        <SectionTitle id="care">Care and cleaning</SectionTitle>
        <p className="leading-relaxed text-char-700">
          Ashley's care guidance by material. Improper cleaning can void the warranty, so always start with the product's
          own tag.
        </p>
        {Object.keys(careGuides).map((id) => (
          <CareGuide key={id} id={id} />
        ))}
        <SourceLink href={sources.care}>Ashley's care and cleaning guide</SourceLink>
      </section>
    </div>
  );
}
