import { BookOpenText, Headphones, Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "../components/ui";
import { useNarration } from "./NarrationProvider";
import type { NarrationMode } from "./speech";
import { msg, useT } from "../i18n";

const MODES: { value: NarrationMode; label: string; short: string }[] = [
  { value: "read", label: msg("Read"), short: msg("Read") },
  { value: "listen", label: msg("Listen"), short: msg("Listen") },
  { value: "both", label: msg("Read + Listen"), short: msg("Both") },
];

/** What the speaker button says, per kind of content (whole phrases, so each language can word them its own way). */
export type NarratedKind = "lesson" | "guide" | "product" | "welcome" | "page" | "question" | "review";
const PHRASES: Record<NarratedKind, { listen: string; pause: string; resume: string }> = {
  lesson: { listen: msg("Listen to this lesson"), pause: msg("Pause the lesson"), resume: msg("Resume the lesson") },
  guide: { listen: msg("Listen to this guide"), pause: msg("Pause the guide"), resume: msg("Resume the guide") },
  product: { listen: msg("Listen to this product"), pause: msg("Pause the product"), resume: msg("Resume the product") },
  welcome: { listen: msg("Listen to this welcome"), pause: msg("Pause the welcome"), resume: msg("Resume the welcome") },
  page: { listen: msg("Listen to this page"), pause: msg("Pause the page"), resume: msg("Resume the page") },
  question: { listen: msg("Listen to this question"), pause: msg("Pause the question"), resume: msg("Resume the question") },
  review: { listen: msg("Listen to the explanations"), pause: msg("Pause the explanations"), resume: msg("Resume the explanations") },
};

/**
 * Wrap any learning content in <Narrated> and it can be read aloud: a Read / Listen / Read + Listen choice and a
 * speaker button sit above it, and the narrator reads exactly the text inside (headings, paragraphs, lists, tables),
 * highlighting what it's reading. Mark anything that shouldn't be read with data-narrate="skip".
 */
export function Narrated({
  title,
  label = "lesson",
  children,
  className,
  barClassName,
  barPlacement = "top",
}: {
  /** What the player shows while reading, e.g. the lesson title. */
  title: string;
  /** How the button names this content: "Listen to this lesson". */
  label?: NarratedKind;
  children: ReactNode;
  className?: string;
  barClassName?: string;
  /** Put the Read / Listen bar under the content instead of above it. */
  barPlacement?: "top" | "bottom";
}) {
  const t = useT();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const phrase = PHRASES[label];
  const n = useNarration();
  const active = n.activeId === id && n.status !== "idle";
  const playing = active && n.status === "playing";
  const mode: NarrationMode = active ? n.settings.mode : "read";
  const { release } = n;

  useEffect(() => () => release(id), [id, release]);

  const choose = (m: NarrationMode) => {
    if (m === "read") {
      n.setMode("read");
      return;
    }
    if (active) n.setMode(m);
    else if (root.current) n.start(id, root.current, title, m);
  };

  const listen = () => {
    if (playing) n.pause();
    else if (active) n.resume();
    else if (root.current) n.start(id, root.current, title, n.settings.mode === "read" ? "both" : n.settings.mode);
  };

  const bar = (
    <div
      data-narrate="skip"
      className={cx(
        "flex flex-wrap items-center gap-3 rounded-[4px] border border-line bg-white px-3 py-2.5 sm:px-4",
        barPlacement === "top" ? "mb-6" : "mt-8",
        barClassName,
      )}
    >
      <button
        type="button"
        onClick={listen}
        disabled={!n.supported}
        aria-label={t(playing ? phrase.pause : active ? phrase.resume : phrase.listen)}
        className={cx(
          "inline-flex h-10 items-center gap-2 rounded-full pr-4 pl-1 text-sm font-bold transition-colors disabled:opacity-50",
          playing ? "bg-teal-700 text-white hover:bg-teal-800" : "bg-teal-50 text-teal-800 hover:bg-teal-100",
        )}
      >
        <span
          className={cx(
            "grid size-8 place-items-center rounded-full",
            playing ? "bg-white/15" : "bg-teal-700 text-white",
          )}
        >
          {playing ? (
            <Pause className="size-4 fill-current" aria-hidden />
          ) : active ? (
            <Play className="ml-0.5 size-4 fill-current" aria-hidden />
          ) : (
            <Headphones className="size-4" aria-hidden />
          )}
        </span>
        {playing ? t("Pause") : active ? t("Resume") : t(phrase.listen)}
      </button>

      <div
        role="group"
        aria-label={t("How do you want to learn?")}
        className="ml-auto inline-flex rounded-full border border-line bg-canvas p-0.5"
      >
        {MODES.map((m) => {
          const on = mode === m.value;
          return (
            <button
              key={m.value}
              type="button"
              aria-pressed={on}
              aria-label={t(m.label)}
              disabled={!n.supported && m.value !== "read"}
              onClick={() => choose(m.value)}
              className={cx(
                "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold tracking-wide transition-colors disabled:opacity-40",
                on ? "bg-white text-teal-800 shadow-sm ring-1 ring-line" : "text-muted hover:text-char-900",
              )}
            >
              {m.value === "read" ? (
                <BookOpenText className="size-3.5" aria-hidden />
              ) : m.value === "listen" ? (
                <Headphones className="size-3.5" aria-hidden />
              ) : null}
              <span className="hidden sm:inline">{t(m.label)}</span>
              <span className="sm:hidden">{t(m.short)}</span>
            </button>
          );
        })}
      </div>
      {!n.supported && (
        <p className="w-full text-xs font-semibold text-muted">
          {t("Listening isn't available in this browser. Try Chrome, Edge or Safari to hear it read aloud.")}
        </p>
      )}
    </div>
  );

  return (
    <div className={className}>
      {barPlacement === "top" && bar}
      <div ref={root} className="narration-root">
        {children}
      </div>
      {barPlacement === "bottom" && bar}
    </div>
  );
}
