import { Pause, Play, RotateCcw, Settings2, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { useState } from "react";
import { cx } from "../components/ui";
import { useNarration } from "./NarrationProvider";
import { RATES } from "./speech";
import { useLanguage, useT } from "../i18n";

const btn =
  "grid size-10 shrink-0 place-items-center rounded-full text-char-800 transition-colors hover:bg-char-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

/** The narrator's controls, docked at the bottom of the screen while a page is being read. */
export function MiniPlayer() {
  const t = useT();
  const language = useLanguage();
  const n = useNarration();
  const [openSettings, setOpenSettings] = useState(false);
  if (n.status === "idle") return null;

  const playing = n.status === "playing";
  const pct = n.blocks ? Math.round(((n.block + (n.status === "done" ? 1 : 0)) / n.blocks) * 100) : 0;

  return (
    <div
      role="region"
      aria-label={t("Narration player")}
      className="narration-player fixed inset-x-3 bottom-[5.75rem] z-40 mx-auto max-w-2xl lg:bottom-6"
    >
      <div className="overflow-hidden rounded-[6px] border border-line bg-white/97 shadow-[0_18px_44px_-14px_rgb(0_0_0/0.35)] backdrop-blur">
        <div className="h-1 bg-char-100" aria-hidden>
          <div className="h-full bg-gold-500 transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex items-center gap-1 px-2 py-2 sm:gap-2 sm:px-3">
          <button
            type="button"
            onClick={playing ? n.pause : n.resume}
            aria-label={playing ? t("Pause") : n.status === "done" ? t("Play again") : t("Resume")}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-teal-700 text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            {playing ? (
              <Pause className="size-5 fill-white" aria-hidden />
            ) : (
              <Play className="ml-0.5 size-5 fill-white" aria-hidden />
            )}
          </button>
          <div className="min-w-0 flex-1 px-1">
            <p className="truncate text-sm font-semibold text-char-900">{n.title}</p>
            <p className="truncate text-xs font-semibold text-muted" aria-live="polite">
              {n.error
                ? n.error
                : n.status === "done"
                  ? t("Finished. Press play to hear it again.")
                  : playing
                    ? t("Reading · part {n} of {total}", { n: n.block + 1, total: n.blocks })
                    : t("Paused · part {n} of {total}", { n: n.block + 1, total: n.blocks })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => n.skip(-1)}
            aria-label={t("Previous paragraph")}
            className={cx(btn, "hidden sm:grid")}
          >
            <SkipBack className="size-[18px]" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => n.skip(1)}
            aria-label={t("Next paragraph")}
            className={cx(btn, "hidden sm:grid")}
          >
            <SkipForward className="size-[18px]" aria-hidden />
          </button>
          <button type="button" onClick={n.replay} aria-label={t("Replay from the beginning")} className={btn}>
            <RotateCcw className="size-[18px]" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setOpenSettings((o) => !o)}
            aria-label={t("Speed, volume and voice")}
            aria-expanded={openSettings}
            className={cx(btn, openSettings && "bg-teal-50 text-teal-800")}
          >
            <Settings2 className="size-[18px]" aria-hidden />
          </button>
          <button type="button" onClick={n.stop} aria-label={t("Stop listening")} className={btn}>
            <X className="size-[18px]" aria-hidden />
          </button>
        </div>

        {openSettings && (
          <div className="grid gap-4 border-t border-line px-4 py-4 sm:grid-cols-2">
            <fieldset>
              <legend className="text-xs font-bold tracking-[0.12em] text-muted uppercase">{t("Speed")}</legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {RATES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={n.settings.rate === r}
                    onClick={() => n.setRate(r)}
                    className={cx(
                      "rounded-full border px-2.5 py-1 text-xs font-bold tabular-nums",
                      n.settings.rate === r
                        ? "border-teal-700 bg-teal-700 text-white"
                        : "border-line text-char-800 hover:border-teal-700",
                    )}
                  >
                    {r}×
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block">
              <span className="text-xs font-bold tracking-[0.12em] text-muted uppercase">{t("Volume")}</span>
              <span className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => n.setVolume(n.settings.volume > 0 ? 0 : 1)}
                  aria-label={n.settings.volume > 0 ? t("Mute") : t("Unmute")}
                  className="text-char-700 hover:text-teal-800"
                >
                  {n.settings.volume > 0 ? (
                    <Volume2 className="size-5" aria-hidden />
                  ) : (
                    <VolumeX className="size-5" aria-hidden />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={n.settings.volume}
                  onChange={(e) => n.setVolume(Number(e.target.value))}
                  aria-label={t("Narration volume")}
                  className="w-full accent-teal-700"
                />
              </span>
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-bold tracking-[0.12em] text-muted uppercase">{t("Voice")}</span>
              <select
                value={n.settings.voices[language] ?? ""}
                onChange={(e) => n.setVoice(e.target.value || null)}
                className="mt-2 h-10 w-full rounded-[3px] border border-line bg-white px-2.5 text-sm text-ink focus:border-teal-700 focus:ring-1 focus:ring-teal-700 focus:outline-none"
              >
                <option value="">{t("Most natural voice on this device (recommended)")}</option>
                {n.voices.map((v) => (
                  <option key={v.uri} value={v.uri}>
                    {v.name}
                  </option>
                ))}
              </select>
              <span className="mt-1.5 block text-xs leading-relaxed text-muted">
                {t("Your choice is remembered on this device. Voices marked Natural, Premium or Enhanced sound the most lifelike. On a phone, the volume buttons also control the narrator.")}
              </span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
