import { ExternalLink, ImageOff, X, ZoomIn } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import photos from "../../content/visuals/photos.json";
import { cx } from "../components/ui";
import { Diagram } from "./Diagrams";
import { msg, t } from "../i18n";

// Photos and diagrams inside lessons and quiz questions.
//   Lessons:   ![Label | optional caption](photo:key)   or   ![Label](diagram:name)
//              Lines next to each other form one group: two side by side make a comparison.
//   Questions: [[photo:key]] or [[diagram:name]] in the prompt (added from `img` in the content files).
// Photos come from the store's website (content/visuals/photos.json); diagrams are drawn in Diagrams.tsx.

type Photo = { src: string; name: string; brand: string | null; item: string; store: string; library: string | null };
const PHOTOS = photos as Record<string, Photo>;

export type VisualRef = { kind: "photo" | "diagram"; key: string };

export function parseRef(ref: string): VisualRef | null {
  const m = /^(photo|diagram):([a-z0-9-]+)$/.exec(ref.trim());
  return m ? { kind: m[1] as VisualRef["kind"], key: m[2] } : null;
}

// Photo names are the store's product names; a few add the state shown, which is translated.
const STATES = [msg("closed"), msg("open"), msg("reclined"), msg("seated"), msg("lifted"), msg("grouped"), msg("apart")];
const photoName = (name: string) =>
  name.replace(/ \((\w+)\)$/, (m, state: string) => (STATES.includes(state) ? ` (${t(state)})` : m));

const sized = (src: string, size: number) => src.replace(/\/images\/stencil\/[^/]+\//, `/images/stencil/${size}x${size}/`);

function PhotoImage({ photo, size, alt, className }: { photo: Photo; size: number; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={cx("grid place-items-center bg-char-50 text-muted", className)}>
        <span className="flex flex-col items-center gap-1 text-xs font-semibold">
          <ImageOff className="size-6" aria-hidden /> {t("Photo unavailable")}
        </span>
      </div>
    );
  }
  return (
    <img
      src={sized(photo.src, size)}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cx("bg-white object-contain", className)}
    />
  );
}

/** Full-screen view of a photo or diagram, so details are easy to see on a phone. */
function Lightbox({ visual, label, onClose }: { visual: VisualRef; label: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);
  const photo = visual.kind === "photo" ? PHOTOS[visual.key] : null;
  return (
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-50 flex flex-col bg-char-950/92 p-3 sm:p-8" onClick={onClose}>
      <div className="flex items-center justify-between gap-3 pb-3 text-white">
        <p className="truncate text-sm font-semibold">{label}</p>
        <button type="button" onClick={onClose} aria-label={t("Close")} className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div className="grid min-h-0 flex-1 place-items-center overflow-auto rounded-[3px] bg-white p-2" onClick={(e) => e.stopPropagation()}>
        {photo ? (
          <PhotoImage photo={photo} size={1280} alt={label} className="max-h-full w-full" />
        ) : (
          <div className="w-full max-w-5xl">
            <Diagram name={visual.key} />
          </div>
        )}
      </div>
    </div>
  );
}

function VisualFrame({
  visual,
  label,
  compact,
  children,
}: {
  visual: VisualRef;
  label: string;
  compact?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("Enlarge: {label}", { label })}
        className={cx(
          "group relative block w-full overflow-hidden rounded-[3px] border border-line bg-white text-left transition-colors hover:border-teal-700",
          visual.kind === "photo" ? (compact ? "aspect-[4/3]" : "aspect-[4/3]") : "p-3 sm:p-4",
        )}
      >
        {children}
        <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-white/90 text-char-700 opacity-80 shadow-sm ring-1 ring-line group-hover:opacity-100">
          <ZoomIn className="size-4" aria-hidden />
        </span>
      </button>
      {open && <Lightbox visual={visual} label={label} onClose={() => setOpen(false)} />}
    </>
  );
}

export type FigureItem = { ref: string; label: string; caption?: string };

/**
 * One or more labeled photos or diagrams from a lesson. Two together are shown side by side for comparing; three or
 * more as a gallery. Each photo names the product it shows and links to it.
 */
export function Figures({ items }: { items: FigureItem[] }) {
  const parsed = items.map((it) => ({ ...it, visual: parseRef(it.ref) })).filter((it) => it.visual) as (FigureItem & {
    visual: VisualRef;
  })[];
  if (!parsed.length) return null;
  const diagramOnly = parsed.length === 1 && parsed[0].visual.kind === "diagram";
  return (
    <div
      className={cx(
        "my-6 grid gap-4",
        parsed.length === 2 && "grid-cols-2 gap-3 sm:gap-5",
        parsed.length === 1 && !diagramOnly && "max-w-xl",
        parsed.length >= 3 && "sm:grid-cols-2 lg:grid-cols-3",
        diagramOnly && "my-7",
      )}
    >
      {parsed.map((it) => {
        const photo = it.visual.kind === "photo" ? PHOTOS[it.visual.key] : null;
        return (
          <figure key={it.ref + it.label} className="min-w-0">
            <VisualFrame visual={it.visual} label={it.label} compact={parsed.length === 2}>
              {photo ? (
                <PhotoImage photo={photo} size={parsed.length === 1 ? 1000 : 700} alt={`${it.label}: ${photoName(photo.name)}`} className="size-full p-2" />
              ) : (
                <Diagram name={it.visual.key} />
              )}
            </VisualFrame>
            <figcaption className="mt-2.5 space-y-1">
              <span className="block text-[15px] leading-snug font-bold text-char-900">{it.label}</span>
              {it.caption && <span className="block text-sm leading-relaxed text-char-700">{it.caption}</span>}
              {photo && (
                <span data-narrate="skip" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted">
                  <span>
                    {photoName(photo.name)} · {photo.item}
                  </span>
                  {photo.library ? (
                    <Link to={photo.library} className="text-teal-700 hover:underline">
                      {t("In the Product Library")}
                    </Link>
                  ) : (
                    <a href={photo.store} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-teal-700 hover:underline">
                      {t("On our website")} <ExternalLink className="size-3" aria-hidden />
                    </a>
                  )}
                </span>
              )}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

const MARKER = /\[\[(photo|diagram):([a-z0-9-]+)\]\]/g;

/** Splits a question prompt into its text and its pictures. */
export function splitPrompt(prompt: string): { text: string; visuals: VisualRef[] } {
  const visuals: VisualRef[] = [];
  for (const m of prompt.matchAll(MARKER)) visuals.push({ kind: m[1] as VisualRef["kind"], key: m[2] });
  return { text: prompt.replace(MARKER, "").replace(/\s+/g, " ").trim(), visuals };
}

/**
 * A quiz question's text with its photos. Pictures are labeled Photo A, B, C only, so the label never gives the
 * answer away.
 */
export function QuestionPrompt({ prompt, as = "p", className }: { prompt: string; as?: "p" | "h2"; className?: string }) {
  const { text, visuals } = splitPrompt(prompt);
  const Tag = as;
  return (
    <>
      <Tag className={className}>{text}</Tag>
      {visuals.length > 0 && (
        <div className={cx("mt-4 grid gap-3", visuals.length === 2 && "grid-cols-2", visuals.length >= 3 && "grid-cols-2 sm:grid-cols-3")}>
          {visuals.map((v, i) => {
            const label =
              visuals.length > 1
                ? t("Photo {letter}", { letter: String.fromCharCode(65 + i) })
                : v.kind === "photo"
                  ? t("Photo")
                  : t("Diagram");
            const photo = v.kind === "photo" ? PHOTOS[v.key] : null;
            return (
              <figure key={`${v.key}-${i}`} className="min-w-0">
                <VisualFrame visual={v} label={label}>
                  {photo ? <PhotoImage photo={photo} size={700} alt={label} className="size-full p-2" /> : <Diagram name={v.key} />}
                </VisualFrame>
                {visuals.length > 1 && <figcaption className="mt-1.5 text-center text-sm font-bold text-char-900">{label}</figcaption>}
              </figure>
            );
          })}
        </div>
      )}
    </>
  );
}

export const photoKeys = Object.keys(PHOTOS);
