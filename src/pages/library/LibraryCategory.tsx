import { ArrowDown } from "lucide-react";
import { useParams } from "react-router-dom";
import { Markdown } from "../../components/Markdown";
import {
  Breadcrumbs,
  LibraryImage,
  LibraryNotFound,
  UntranslatedNote,
  ProductCard,
  SectionTitle,
} from "../../components/library/LibraryBits";
import { findCategory } from "../../library/data";
import { Narrated } from "../../narration/Narrated";
import { useT } from "../../i18n";

export default function LibraryCategory() {
  const t = useT();
  const { category: categoryId } = useParams();
  const category = findCategory(categoryId);
  if (!category) return <LibraryNotFound />;

  return (
    <div className="fade-in">
      <Breadcrumbs items={[{ to: "/library", label: t("Product Library") }, { label: category.name }]} />
      {!category.translated && <UntranslatedNote />}

      <header className="mb-10 grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-center">
        <div>
          <p className="eyebrow text-gold-700">{t("Product Library")}</p>
          <h1 className="title-rule mt-2 font-display text-[34px] leading-tight text-char-900 sm:text-[40px]">
            {category.name}
          </h1>
          <p className="mt-5 max-w-2xl leading-relaxed text-char-700">{category.summary}</p>
          <a href="#products" className="caps-link mt-5 inline-flex">
            {category.products.length === 1
              ? t("1 product in this category")
              : t("{n} products in this category", { n: category.products.length })}
            <ArrowDown className="size-3.5" aria-hidden />
          </a>
        </div>
        <LibraryImage
          src={category.cover.images[0]}
          alt=""
          size={700}
          eager
          className="hidden aspect-[4/3] w-full rounded-[3px] border border-line p-3 lg:block"
        />
      </header>

      <section aria-labelledby="know" className="max-w-3xl">
        <SectionTitle id="know">{t("What to know")}</SectionTitle>
        <Narrated title={t("{category}: what to know", { category: category.name })} label="guide">
          <div className="text-[16px] leading-relaxed text-char-800">
            <Markdown source={category.guide} />
          </div>
        </Narrated>
      </section>

      <section aria-labelledby="products" className="mt-14">
        <SectionTitle id="products">{t("Products")}</SectionTitle>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {category.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </ul>
      </section>
    </div>
  );
}
