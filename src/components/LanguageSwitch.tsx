import { Languages } from "lucide-react";
import { LANGUAGES, useT } from "../i18n";
import { useLanguageControl } from "../i18n/LanguageProvider";
import { cx } from "./ui";

/**
 * English / Español. `compact` shows EN / ES for tight phone headers; the full names stay available to screen
 * readers. Each option is labeled in its own language so a Spanish speaker can find it on an English page.
 */
export function LanguageSwitch({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { language, changing, setLanguage } = useLanguageControl();
  const t = useT();
  return (
    <div
      role="group"
      aria-label={t("Language")}
      className={cx("inline-flex items-center gap-1 rounded-full border border-line bg-white p-0.5", changing && "opacity-70", className)}
    >
      {!compact && <Languages className="ml-1.5 size-3.5 text-muted" aria-hidden />}
      {LANGUAGES.map((l) => {
        const active = language === l.code;
        return (
          <button
            key={l.code}
            type="button"
            lang={l.code}
            aria-pressed={active}
            aria-label={l.label}
            disabled={changing}
            onClick={() => void setLanguage(l.code)}
            className={cx(
              "rounded-full font-semibold transition-colors",
              compact ? "px-2.5 py-1 text-xs tracking-wide" : "px-3 py-1 text-[13px]",
              active ? "bg-teal-700 text-white" : "text-char-600 hover:bg-char-50 hover:text-char-900",
            )}
          >
            {compact ? l.short : l.label}
          </button>
        );
      })}
    </div>
  );
}
