import { ExternalLink } from "lucide-react";
import { careGuides, sources, warranty } from "../../library/data";
import { Markdown } from "../Markdown";
import { BulletList, InfoTable } from "./LibraryBits";

export function WarrantyTable({ type }: { type: string }) {
  const w = warranty.types[type];
  if (!w) return null;
  return (
    <div className="space-y-3">
      <h3 className="text-[17px] font-semibold text-char-900">{w.title}</h3>
      {w.rows.length > 0 && (
        <InfoTable head={["Part", "Coverage", "Labor"]} rows={w.rows.map(([part, period, labor]) => [part, period, labor || "Not stated"])} />
      )}
      {w.notes && <BulletList items={w.notes} />}
    </div>
  );
}

export function WarrantyTerms() {
  return (
    <div className="space-y-3">
      <h3 className="text-[17px] font-semibold text-char-900">Terms for every Ashley product</h3>
      <BulletList items={warranty.general} />
      <SourceLink href={sources.warranty}>Ashley's warranty information</SourceLink>
    </div>
  );
}

export function CareGuide({ id }: { id: string }) {
  const guide = careGuides[id];
  if (!guide) return null;
  return (
    <div className="rounded-[3px] border border-line bg-white p-4 sm:p-5">
      <h3 className="text-[17px] font-semibold text-char-900">{guide.title}</h3>
      {guide.intro && <p className="mt-1.5 text-[15px] leading-relaxed text-char-700">{guide.intro}</p>}
      <div className="mt-1 [&_ul]:my-3">
        <Markdown source={guide.items.map((i) => `- ${i}`).join("\n")} />
      </div>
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
      <span className="sr-only">(opens ashleyfurniture.com)</span>
    </a>
  );
}
