import { ArrowLeft, ArrowRight, Check, CloudOff, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, LinkButton, cx } from "../../components/ui";
import { formatDate } from "../../lib/format";
import { Narrated } from "../../narration/Narrated";
import {
  EMPTY_ANSWERS,
  MAX_ANSWER,
  QUESTIONS,
  completeOnboarding,
  saveOnboarding,
  type AnswerKey,
  type Answers,
} from "../../lib/onboarding";
import { friendly } from "../../lib/supabase";
import { useOnboarding } from "./OnboardingLayout";
import { useT } from "../../i18n";

type SaveState = "idle" | "saving" | "saved" | "error";

function SaveIndicator({ state }: { state: SaveState }) {
  const t = useT();
  if (state === "idle") return <span className="text-muted">{t("Your answers save as you type.")}</span>;
  if (state === "saving")
    return (
      <span className="inline-flex items-center gap-1.5 text-muted">
        <Loader2 className="size-4 animate-spin" aria-hidden /> {t("Saving…")}
      </span>
    );
  if (state === "error")
    return (
      <span className="inline-flex items-center gap-1.5 text-red-700">
        <CloudOff className="size-4" aria-hidden /> {t("Not saved yet. Check your connection.")}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 text-teal-800">
      <Check className="size-4" aria-hidden /> {t("Saved. You can come back and finish later.")}
    </span>
  );
}

/**
 * Introduction, step 2: questions about the new employee, saved as they type. Add questions in QUESTIONS
 * (lib/onboarding.ts). After it's submitted, the page shows what they wrote.
 */
export default function AboutYou() {
  const t = useT();
  const { status } = useOnboarding();
  const done = status.step === "complete";
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Answers>({ ...EMPTY_ANSWERS, ...status.answers });
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef(answers);
  latest.current = answers;

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    if (!dirty.current) return true;
    dirty.current = false;
    setSaveState("saving");
    try {
      await saveOnboarding(latest.current);
      setSaveState(dirty.current ? "saving" : "saved");
      return true;
    } catch {
      dirty.current = true;
      setSaveState("error");
      return false;
    }
  }, []);

  // Save a moment after typing stops, and when the page is hidden or closed.
  useEffect(() => {
    const onHide = () => void flush();
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onHide);
      void flush();
    };
  }, [flush]);

  const update = (key: AnswerKey, value: string) => {
    if (done) return;
    setAnswers((a) => ({ ...a, [key]: value.slice(0, MAX_ANSWER) }));
    dirty.current = true;
    setSaveState("saving");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), 900);
  };

  const missing = QUESTIONS.filter((q) => !answers[q.key].trim());

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (missing.length) {
      setShowErrors(true);
      document.getElementById(`q-${missing[0].key}`)?.focus();
      return;
    }
    setBusy(true);
    window.clearTimeout(timer.current);
    dirty.current = false;
    try {
      const result = await completeOnboarding(answers);
      const to = result.start ? `/certifications/${result.start.category}/lessons/${result.start.lesson}` : "/home";
      navigate(to, { replace: true, state: { welcome: true }, viewTransition: true });
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(friendly(err));
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl pt-8 sm:pt-12">
      <Link
        to="/introduction"
        viewTransition
        className="inline-flex items-center gap-1 text-sm font-semibold text-char-700 hover:text-teal-800 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> {t("Watch the welcome video again")}
      </Link>

      <section className="mt-6 text-center">
        <p className="intro-rise eyebrow font-bold text-gold-700">{t("Step 2 of 2")}</p>
        <h1
          className="intro-headline title-rule title-rule-center mt-5 font-display text-[44px] leading-[1] font-semibold tracking-[0.02em] text-teal-800 uppercase sm:text-[68px] lg:text-[80px]"
          style={{ animationDelay: "120ms" }}
        >
          {t("Now tell me about yourself")}
        </h1>
        <div
          className="intro-rise mx-auto mt-8 max-w-2xl text-[17px] leading-relaxed text-char-700 sm:text-lg"
          style={{ animationDelay: "420ms" }}
        >
          <Narrated
            title={t("Now tell me about yourself")}
            label="page"
            barClassName="mx-auto w-fit justify-center text-left"
          >
            <div className="space-y-4">
              <p>{t("Every great team is made up of individuals with different personalities, interests, and experiences.")}</p>
              <p>
                {t("We'd love to learn a little more about you outside of work. This isn't a job interview or a test. It's simply an opportunity for us to get to know you as a person and help make you feel welcome.")}
              </p>
            </div>
          </Narrated>
        </div>
      </section>

      <form onSubmit={(e) => void submit(e)} className="mt-10 space-y-5" noValidate>
        {QUESTIONS.map((q, i) => {
          const invalid = showErrors && !answers[q.key].trim();
          const left = MAX_ANSWER - answers[q.key].length;
          return (
            <div
              key={q.key}
              className={cx(
                "rounded-[3px] border bg-white p-5 transition-colors sm:p-7",
                invalid ? "border-red-300" : "border-line focus-within:border-teal-700",
              )}
            >
              <div className="flex gap-4">
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-gold-100 font-display text-lg text-gold-800"
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`q-${q.key}`}
                    className="block font-display text-[22px] leading-snug text-char-900 sm:text-2xl"
                  >
                    {t(q.title)}
                  </label>
                  <p id={`q-${q.key}-hint`} className="mt-1.5 text-[15px] leading-relaxed text-muted">
                    {t(q.description)}
                  </p>
                </div>
              </div>
              <textarea
                id={`q-${q.key}`}
                value={answers[q.key]}
                onChange={(e) => update(q.key, e.target.value)}
                readOnly={done}
                placeholder={t(q.placeholder)}
                rows={5}
                maxLength={MAX_ANSWER}
                aria-describedby={`q-${q.key}-hint${invalid ? ` q-${q.key}-error` : ""}`}
                aria-invalid={invalid || undefined}
                className={cx(
                  "mt-5 block min-h-36 w-full resize-y rounded-[3px] border bg-white px-4 py-3 text-[16px] leading-relaxed text-ink placeholder:text-muted/60",
                  "focus:border-teal-700 focus:ring-1 focus:ring-teal-700 focus:outline-none",
                  invalid ? "border-red-400" : "border-line",
                )}
              />
              <div className="mt-2 flex justify-between gap-3 text-xs">
                {invalid ? (
                  <p id={`q-${q.key}-error`} className="font-semibold text-red-700">
                    {t("Add a few words here before you finish.")}
                  </p>
                ) : (
                  <span />
                )}
                {left < 300 && <span className="text-muted">{t("{n} characters left", { n: left })}</span>}
              </div>
            </div>
          );
        })}

        <div className="rounded-[3px] bg-sand-100 px-6 py-8 text-center sm:px-10">
          <p className="mx-auto max-w-xl font-display text-[22px] leading-snug text-char-900 italic sm:text-2xl">
            {t("Thank you for taking the time to introduce yourself! We're excited to have you here and look forward to getting to know you better. Welcome aboard!")}
          </p>
        </div>

        <div className="flex flex-col items-center gap-4 pt-4">
          {showErrors && missing.length > 0 && (
            <Alert tone="warning" className="w-full max-w-lg">
              {missing.length === 1
                ? t("One question still needs an answer.")
                : t("{n} questions still need an answer.", { n: missing.length })}
            </Alert>
          )}
          {error && (
            <Alert tone="error" className="w-full max-w-lg">
              {error}
            </Alert>
          )}
          {done ? (
            <>
              <p className="text-sm font-semibold text-muted">
                {status.completed_at
                  ? t("You finished your introduction on {date}.", { date: formatDate(status.completed_at) })
                  : t("You finished your introduction.")}
              </p>
              <LinkButton
                to="/home"
                viewTransition
                variant="primary"
                size="lg"
                className="h-auto min-h-14 w-full max-w-lg px-6 py-3.5 text-[14px] leading-snug tracking-[0.14em] uppercase"
              >
                {t("Back to My Sales Certifications")} <ArrowRight className="size-5" aria-hidden />
              </LinkButton>
            </>
          ) : (
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={busy}
              className="h-auto min-h-14 w-full max-w-lg px-6 py-3.5 text-[14px] leading-snug tracking-[0.14em] uppercase"
            >
              {t("Complete introduction & start training")}
            </Button>
          )}
          {!done && (
            <p className="text-sm" aria-live="polite">
              <SaveIndicator state={saveState} />
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
