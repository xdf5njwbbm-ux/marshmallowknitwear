import { Markdown } from "../../components/Markdown";
import { Breadcrumbs, SourceLink } from "../../components/library/LibraryBits";
import { overview, storeSite } from "../../library/data";
import { Narrated } from "../../narration/Narrated";

export default function LibraryGuide() {
  return (
    <div className="fade-in">
      <Breadcrumbs
        items={[{ to: "/library", label: "Product Library" }, { label: "How to use the Product Library" }]}
      />
      <header className="mb-8">
        <p className="eyebrow text-gold-700">Start here</p>
        <h1 className="title-rule mt-2 font-display text-[34px] leading-tight text-char-900 sm:text-[40px]">
          How to use the Product Library
        </h1>
      </header>

      <Narrated title="How to use the Product Library" label="guide" className="max-w-3xl">
        <article className="text-[16px] leading-relaxed text-char-800">
          <Markdown source={overview} />
        </article>
      </Narrated>

      <p className="mt-10 max-w-3xl border-t border-line pt-5">
        <SourceLink href={storeSite.url}>{`Open ${storeSite.name}`}</SourceLink>
      </p>
    </div>
  );
}
