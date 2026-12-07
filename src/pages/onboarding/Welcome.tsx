import { ArrowDown, ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logoUrl from "../../assets/furniture-source-logo.png";
import { useProfile } from "../../auth/AuthProvider";
import { IntroVideo } from "../../components/onboarding/IntroVideo";
import { Narrated } from "../../narration/Narrated";
import { Alert, Button, cx } from "../../components/ui";
import { firstName } from "../../lib/format";
import { saveOnboarding, type VideoProgress } from "../../lib/onboarding";
import { friendly } from "../../lib/supabase";
import { useOnboarding } from "./OnboardingLayout";
import { useT } from "../../i18n";

/**
 * Introduction, step 1: the welcome and the required training video. NEXT stays locked until the server says the
 * whole video has been watched (the server also refuses the next step until then).
 */
export default function Welcome() {
  const t = useT();
  const profile = useProfile();
  const { status, setStatus } = useOnboarding();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const done = status.step === "complete";
  const progress: VideoProgress = status.video_progress ?? {
    required: false,
    furthest: 0,
    duration: null,
    completed: true,
    completed_at: null,
  };
  const unlocked = done || progress.completed;
  const length = status.video.duration ?? progress.duration;
  const watchedPct = length ? Math.min(100, Math.floor((progress.furthest / length) * 100)) : 0;

  const next = async () => {
    setError(null);
    if (done) {
      navigate("/introduction/about-you", { viewTransition: true });
      window.scrollTo({ top: 0 });
      return;
    }
    setBusy(true);
    try {
      setStatus(await saveOnboarding({}, true));
      navigate("/introduction/about-you", { viewTransition: true });
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(friendly(e));
      setBusy(false);
    }
  };

  return (
    <div>
      {/* The welcome: big, centred, the first thing a new employee sees. */}
      <section className="intro-hero relative -mx-4 flex min-h-[calc(100dvh-4.5rem)] flex-col items-center justify-center overflow-hidden px-5 py-14 text-center sm:-mx-6">
        <div aria-hidden className="intro-glow pointer-events-none absolute inset-0" />
        <img
          src={logoUrl}
          alt="Furniture Source"
          className="intro-rise relative h-20 w-auto sm:h-28"
          style={{ animationDelay: "80ms" }}
        />
        <p className="intro-rise eyebrow relative mt-8 font-bold text-gold-700" style={{ animationDelay: "260ms" }}>
          {t("Hi {name}, you made it", { name: firstName(profile.full_name, t("there")) })}
        </p>
        <h1
          className="intro-headline relative mt-4 max-w-5xl font-display text-[52px] leading-[0.98] font-semibold tracking-[0.02em] text-teal-800 uppercase sm:text-[84px] lg:text-[112px]"
          style={{ animationDelay: "380ms" }}
        >
          {t("Welcome to")} <br />
          {t("the")} <span className="text-gold-600">{t("team!")}</span>
        </h1>
        <span
          aria-hidden
          className="intro-rule relative mt-7 block h-[3px] w-28 bg-gold-500"
          style={{ animationDelay: "700ms" }}
        />
        <div className="intro-rise relative mx-auto mt-8 max-w-2xl" style={{ animationDelay: "820ms" }}>
          <Narrated
            title={t("Welcome to the team!")}
            label="welcome"
            barPlacement="bottom"
            barClassName="mx-auto w-fit justify-center"
          >
            <div className="space-y-4 text-[17px] leading-relaxed text-char-700 sm:text-lg">
              <p>
                {t("We're excited to have you join our team! Starting a new position is an exciting opportunity, and we're looking forward to helping you develop your skills, grow professionally, and become a valuable part of our company.")}
              </p>
              <p>
                {t("Before you begin your training, we'd like to take a moment to introduce ourselves and welcome you personally.")}
              </p>
            </div>
          </Narrated>
        </div>
        <a
          href="#owner-video"
          className="intro-rise relative mt-10 inline-flex flex-col items-center gap-1 text-xs font-bold tracking-[0.16em] text-teal-800 uppercase hover:text-teal-900"
          style={{ animationDelay: "1000ms" }}
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("owner-video")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          {t("Watch the welcome video")}
          <ArrowDown className="intro-bob size-5" aria-hidden />
        </a>
      </section>

      {/* The required video. */}
      <section aria-labelledby="owner-video" className="mx-auto max-w-5xl scroll-mt-24 pt-6 sm:pt-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow font-bold text-gold-700">{done ? t("Watch any time") : t("Required")}</p>
          <h2 id="owner-video" className="mt-3 font-display text-[32px] leading-tight text-teal-800 sm:text-[40px]">
            {t("A Personal Welcome From Our Owner")}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
            {t("Take a few minutes to watch this introduction from our owner. You'll learn more about our company, our expectations, our team culture, and what makes working here special.")}
          </p>
        </div>
        <IntroVideo
          video={status.video}
          mode={done ? "free" : "required"}
          progress={progress}
          onProgress={(p) => setStatus({ ...status, video_progress: p })}
          className="mt-8"
        />

        <div
          aria-live="polite"
          className={cx(
            "mx-auto mt-5 flex max-w-3xl items-start gap-3 rounded-[3px] border px-4 py-3.5 text-[15px] leading-relaxed sm:items-center",
            unlocked ? "border-teal-700/30 bg-teal-50 text-teal-900" : "border-gold-500/40 bg-gold-50 text-char-900",
          )}
        >
          {unlocked ? (
            <>
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-teal-700 sm:mt-0" aria-hidden />
              <span className="font-semibold">
                {status.video.kind === "none" && !done
                  ? t("The welcome video hasn't been added yet, so you can continue.")
                  : t("Video complete. You can continue.")}
              </span>
            </>
          ) : (
            <>
              <Lock className="mt-0.5 size-5 shrink-0 text-gold-700 sm:mt-0" aria-hidden />
              <span className="flex-1">
                <span className="font-semibold">{t("Please watch the entire video to continue.")}</span>{" "}
                <span className="text-char-700">
                  {t("Skipping ahead isn't available, and your place is saved if you leave.")}
                </span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{t("{n}% watched", { n: watchedPct })}</span>
            </>
          )}
        </div>
      </section>

      <div className="mx-auto mt-12 flex max-w-5xl flex-col items-center gap-4 border-t border-line pt-10">
        {error && (
          <Alert tone="error" className="w-full max-w-md">
            {error}
          </Alert>
        )}
        <Button
          variant="primary"
          size="lg"
          loading={busy}
          disabled={!unlocked}
          aria-describedby="next-hint"
          onClick={() => void next()}
          className="h-16 w-full max-w-sm text-[16px] font-bold tracking-[0.22em] uppercase"
        >
          {unlocked ? (
            <>
              {t("Next")} <ArrowRight className="size-5" aria-hidden />
            </>
          ) : (
            <>
              <Lock className="size-5" aria-hidden /> {t("Next")}
            </>
          )}
        </Button>
        <p id="next-hint" className="text-sm font-semibold text-muted">
          {unlocked ? t("Next: tell us about yourself.") : t("NEXT unlocks when you've watched the whole video.")}
        </p>
      </div>
    </div>
  );
}
