import { Lightbulb } from "lucide-react";
import type { ReactNode } from "react";

// A small, safe renderer for lesson text. It builds React elements directly (no HTML strings), so lesson
// content can never inject markup. Supports: ## and ### headings, paragraphs, "- " and "1. " lists,
// "| a | b |" tables, "> " tip callouts, and **bold** / *italic* inline.

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold text-navy-900">{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    const key = `b${i}`;

    if (!trimmed) {
      i += 1;
      continue;
    }
    if (trimmed.startsWith("### ")) {
      blocks.push(<h3 key={key} className="mt-6 mb-2 text-lg font-semibold text-navy-900">{inline(trimmed.slice(4))}</h3>);
      i += 1;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push(<h2 key={key} className="mt-8 mb-3 font-display text-[22px] leading-snug text-navy-900 first:mt-0">{inline(trimmed.slice(3))}</h2>);
      i += 1;
      continue;
    }
    if (trimmed.startsWith(">")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quote.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(
        <aside key={key} className="my-5 flex gap-3 rounded-2xl border border-gold-300 bg-gold-200/40 p-4 text-[15px] leading-relaxed text-navy-900">
          <Lightbulb className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden />
          <p>{inline(quote.join(" "))}</p>
        </aside>,
      );
      continue;
    }
    if (trimmed.startsWith("|")) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(lines[i]);
        i += 1;
      }
      const [head, ...rest] = rows;
      const body = rest.filter((r) => !/^\s*\|?\s*:?-{2,}/.test(r));
      blocks.push(
        <div key={key} className="my-5 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[20rem] text-left text-[15px]">
            <thead className="bg-navy-50 text-navy-900">
              <tr>
                {cells(head).map((c, j) => (
                  <th key={j} className="px-3.5 py-2.5 font-semibold">{inline(c)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {body.map((r, k) => (
                <tr key={k}>
                  {cells(r).map((c, j) => (
                    <td key={j} className="px-3.5 py-2.5 align-top">{inline(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^- /.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^- /.test(lines[i].trim())) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <ul key={key} className="my-4 space-y-2 pl-1">
          {items.map((item, j) => (
            <li key={j} className="flex gap-3 leading-relaxed">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-gold-500" aria-hidden />
              <span>{inline(item)}</span>
            </li>
          ))}
        </ul>,
      );
      continue;
    }
    if (/^\d+\. /.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\. /, ""));
        i += 1;
      }
      blocks.push(
        <ol key={key} className="my-4 space-y-2.5">
          {items.map((item, j) => (
            <li key={j} className="flex gap-3 leading-relaxed">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-bold text-gold-400">{j + 1}</span>
              <span>{inline(item)}</span>
            </li>
          ))}
        </ol>,
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(##|>|\||- |\d+\. )/.test(lines[i].trim())) {
      para.push(lines[i].trim());
      i += 1;
    }
    blocks.push(<p key={key} className="my-4 leading-relaxed">{inline(para.join(" "))}</p>);
  }

  return <div className="text-[16px] text-ink">{blocks}</div>;
}
