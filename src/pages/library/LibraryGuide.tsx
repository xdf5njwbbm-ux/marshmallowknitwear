import { Markdown } from "../../components/Markdown";
import { Breadcrumbs, SourceLink, UntranslatedNote } from "../../components/library/LibraryBits";
import { useT } from "../../i18n";
import { getOverview, storeSite } from "../../library/data";
import { Narrated } from "../../narration/Narrated";

export default function LibraryGuide() {
  const t = useT();
  const overview = getOverview();
  return (
    <div className="fade-in">
      <Breadcrumbs
        items={[{ to: "/library", label: t("Product Library") }, { label: t("How to use the Product Library") }]}
      />
      {!overview.translated && <UntranslatedNote />}
      <header className="mb-8">
        <p className="eyebrow text-gold-700">{t("Start here")}</p>
        <h1 className="title-rule mt-2 font-display text-[34px] leading-tight text-char-900 sm:text-[40px]">
          {t("How to use the Product Library")}
        </h1>
      </header>

      <Narrated title={t("How to use the Product Library")} label="guide" className="max-w-3xl">
        <article className="text-[16px] leading-relaxed text-char-800">
          <Markdown source={overview.text} />
        </article>
      </Narrated>

      <p className="mt-10 max-w-3xl border-t border-line pt-5">
        <SourceLink href={storeSite.url}>{t("Open {site}", { site: storeSite.name })}</SourceLink>
      </p>
    </div>
  );
}
