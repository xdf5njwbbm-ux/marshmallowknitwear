import { ArrowRight, BookOpenText, Hash, Tags } from "lucide-react";
import { Link } from "react-router-dom";
import { LibraryImage } from "../../components/library/LibraryBits";
import { useT } from "../../i18n";
import { brandCount, checkedOn, formatChecked, getCategories, productCount } from "../../library/data";

export default function LibraryHome() {
  const t = useT();
  const categories = getCategories();
  return (
    <div className="fade-in space-y-10">
      <section className="rounded-[3px] bg-sand-100 px-6 py-8 sm:px-10 sm:py-10">
        <p className="eyebrow text-gold-700">{t("Product knowledge")}</p>
        <h1 className="title-rule mt-2 font-display text-[36px] leading-tight text-char-900 sm:text-[44px]">
          {t("Product Library")}
        </h1>
        <p className="mt-5 max-w-2xl leading-relaxed text-char-700">
          {t("The furniture on our own website, explained piece by piece: the same photos, item numbers, specifications and descriptions customers see online, with notes on what to show and what to ask. Read it before you sell it, and come back whenever a guest asks something you're not sure about.")}
        </p>
        <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-4 border-t border-sand-300 pt-5">
          <div>
            <dt className="eyebrow text-sand-700">{t("Categories")}</dt>
            <dd className="mt-1 font-display text-[34px] leading-none text-teal-700">{categories.length}</dd>
          </div>
          <div>
            <dt className="eyebrow text-sand-700">{t("Products")}</dt>
            <dd className="mt-1 font-display text-[34px] leading-none text-teal-700">{productCount}</dd>
          </div>
          <div>
            <dt className="eyebrow text-sand-700">{t("Brands")}</dt>
            <dd className="mt-1 font-display text-[34px] leading-none text-teal-700">{brandCount}</dd>
          </div>
          <div>
            <dt className="eyebrow text-sand-700">{t("Checked against the website")}</dt>
            <dd className="mt-2.5 text-[15px] font-semibold text-char-900">{formatChecked(checkedOn)}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="start-here">
        <h2 id="start-here" className="title-rule mb-6 font-display text-[28px] text-char-900">
          {t("Start here")}
        </h2>
        <Link
          to="/library/guide"
          className="group grid gap-5 rounded-[3px] border border-line bg-white p-5 transition-colors hover:border-teal-700 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6"
        >
          <div>
            <h3 className="font-display text-[23px] leading-snug text-char-900 group-hover:text-teal-800">
              {t("How to use the Product Library")}
            </h3>
            <p className="mt-2 leading-relaxed text-char-700">
              {t("How each product page is organized, the brands we carry, how to read item numbers, and what to do when the website doesn't give a detail.")}
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-char-700">
              <li className="flex items-center gap-1.5">
                <BookOpenText className="size-4 text-teal-700" aria-hidden /> {t("Reading a product page")}
              </li>
              <li className="flex items-center gap-1.5">
                <Tags className="size-4 text-teal-700" aria-hidden /> {t("Brands")}
              </li>
              <li className="flex items-center gap-1.5">
                <Hash className="size-4 text-teal-700" aria-hidden /> {t("Item numbers")}
              </li>
            </ul>
          </div>
          <span className="caps-link">
            {t("Read the guide")} <ArrowRight className="size-3.5" aria-hidden />
          </span>
        </Link>
      </section>

      <section aria-labelledby="categories">
        <h2 id="categories" className="title-rule mb-6 font-display text-[28px] text-char-900">
          {t("Browse by category")}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                to={`/library/${c.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-none border-2 border-teal-700 bg-white transition-colors hover:border-teal-900"
              >
                <LibraryImage
                  src={c.cover.images[0]}
                  alt=""
                  size={700}
                  className="aspect-[16/10] w-full border-b border-line p-3"
                />
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <h3 className="font-display text-[22px] leading-snug text-char-900 group-hover:text-teal-800">{c.name}</h3>
                  <p className="text-sm leading-relaxed text-char-700">{c.summary}</p>
                  <p className="mt-auto flex items-center justify-between pt-2">
                    <span className="text-sm text-muted">
                      {c.products.length === 1 ? t("1 product") : t("{n} products", { n: c.products.length })}
                    </span>
                    <span className="caps-link">
                      {t("Learn")} <ArrowRight className="size-3.5" aria-hidden />
                    </span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
