import { ArrowLeft, ArrowRight, Award, CircleCheck, CircleX, ClipboardCheck, LoaderCircle, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Alert, Button, Card, ConfirmDialog, LinkButton, Spinner, cx } from "../../components/ui";
import {
  fetchMyCategory,
  KIND_LABEL,
  reviewAttempt,
  saveAnswer,
  startAttempt,
  submitAttempt,
  type AttemptPayload,
  type CertAssessmentItem,
  type CertCheck,
  type ReviewResult,
  type SubmitResult,
} from "../../lib/certs";
import { friendly } from "../../lib/supabase";
import { useLoad } from "../../lib/useLoad";
import { QuestionPrompt } from "../../visuals/Visuals";

function Review({ attemptId, categoryId }: { attemptId: string; categoryId: string }) {
  const { data, error, loading } = useLoad(() => reviewAttempt(attemptId), attemptId);
  const navigate = useNavigate();
  if (loading && !data) return <Spinner label="Loading your results" />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return null;
  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">Review · {KIND_LABEL[data.assessment.kind]}</p>
        <h1 className="mt-1 font-display text-[30px] text-char-900">{data.assessment.title}</h1>
        <p className="mt-2 text-[15px] text-ink">
          You scored <b>{data.score}%</b> ({data.correct} of {data.total}). The pass mark is {data.pass_percent}%.
        </p>
        {!data.passed && (
          <p className="mt-2 text-sm text-muted">
            Read why each answer was wrong below. Then you can retake it. Questions and their order change each time.
          </p>
        )}
      </Card>
      <MissedList missed={data.missed} />
      <div className="flex flex-col gap-2 sm:flex-row">
        {!data.passed && !data.invalidated && (
          <Button variant="primary" onClick={() => navigate(`/certifications/${categoryId}/assessments/${data.assessment.id}`)}>
            Retake now
          </Button>
        )}
        <LinkButton to={`/certifications/${categoryId}`} variant="outline">
          Back to the category
        </LinkButton>
      </div>
    </div>
  );
}

function MissedList({ missed }: { missed: ReviewResult["missed"] }) {
  if (!missed.length) return <Alert tone="success">No missed questions. Nice work.</Alert>;
  return (
    <Card>
      <ul className="divide-y divide-line">
        {missed.map((m, i) => (
          <li key={m.question_id} className="space-y-2 px-5 py-4">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">Missed question {i + 1}</p>
            <QuestionPrompt prompt={m.prompt} className="font-semibold text-char-900" />
            <p className="flex items-start gap-1.5 text-sm text-red-700">
              <CircleX className="mt-0.5 size-4 shrink-0" aria-hidden /> Your answer: {m.your_answer ?? "—"}
            </p>
            <p className="rounded-sm bg-char-50 p-3 text-sm leading-relaxed text-ink">{m.explanation}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Result({ result, categoryId, onReview }: { result: SubmitResult; categoryId: string; onReview: () => void }) {
  return (
    <Card className="p-6 text-center sm:p-10">
      <div
        className={cx(
          "mx-auto grid size-16 place-items-center rounded-full",
          result.newly_certified ? "bg-gold-500 text-white" : result.passed ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700",
        )}
      >
        {result.newly_certified ? <Award className="size-8" /> : result.passed ? <CircleCheck className="size-8" /> : <CircleX className="size-8" />}
      </div>
      <p className="mt-5 font-display text-[64px] leading-none text-char-900">{result.score}%</p>
      <p className="mt-2 text-muted">
        {result.correct} of {result.total} correct · pass mark {result.pass_percent}%
      </p>
      <h1 className="mt-4 font-display text-[30px] text-char-900">
        {result.newly_certified ? "You're certified!" : result.passed ? "Passed" : "Not passed yet"}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-muted">
        {result.newly_certified
          ? "You've passed everything in this category. You're now authorized to sell it on your own."
          : result.passed
            ? "Your score is saved. Keep going with the next step."
            : "Review the questions you missed first, then you can retake it."}
      </p>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        {result.missed > 0 && (
          <Button variant={result.passed ? "outline" : "primary"} onClick={onReview}>
            Review missed questions
          </Button>
        )}
        <LinkButton to={`/certifications/${categoryId}`} variant={result.passed ? "primary" : "outline"}>
          Back to the category
        </LinkButton>
      </div>
    </Card>
  );
}

function Quiz({ attempt, onSubmitted }: { attempt: AttemptPayload; onSubmitted: (r: SubmitResult) => void }) {
  const questions = attempt.questions;
  const [answers, setAnswers] = useState<Record<string, string>>(attempt.answers);
  const firstOpen = Math.max(0, questions.findIndex((q) => !attempt.answers[q.id]));
  const [index, setIndex] = useState(firstOpen);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const q = questions[index];
  const answered = questions.filter((x) => answers[x.id]).length;
  const allAnswered = answered === questions.length;

  const choose = async (option: string) => {
    const previous = answers[q.id];
    setAnswers((a) => ({ ...a, [q.id]: option }));
    setSaving(q.id);
    setError(null);
    try {
      await saveAnswer(attempt.attempt_id, q.id, option);
    } catch (e) {
      setAnswers((a) => {
        const next = { ...a };
        if (previous) next[q.id] = previous;
        else delete next[q.id];
        return next;
      });
      setError(friendly(e));
    } finally {
      setSaving(null);
    }
  };

  const submit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      onSubmitted(await submitAttempt(attempt.attempt_id));
    } catch (e) {
      setSubmitError(friendly(e));
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center justify-between text-sm font-semibold text-muted">
          <span>
            Question {index + 1} of {questions.length}
          </span>
          <span>{answered} answered</span>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden>
          {questions.map((x, i) => (
            <span
              key={x.id}
              className={cx(
                "h-1.5 flex-1 rounded-full",
                i === index ? "bg-teal-700" : answers[x.id] ? "bg-sand-500" : "bg-char-100",
              )}
            />
          ))}
        </div>
      </div>

      <Card className="p-5 sm:p-7">
        <QuestionPrompt as="h2" prompt={q.prompt} className="text-lg leading-snug font-semibold text-char-900 sm:text-xl" />
        <fieldset className="mt-5 space-y-2.5" aria-label="Answers">
          {q.options.map((o) => {
            const selected = answers[q.id] === o.id;
            return (
              <label
                key={o.id}
                className={cx(
                  "flex cursor-pointer items-start gap-3 rounded-sm border p-4 text-[15px] leading-relaxed transition-colors",
                  selected ? "border-teal-700 bg-char-50 ring-2 ring-teal-700" : "border-line hover:border-char-600/40 hover:bg-char-50/50",
                )}
              >
                <input
                  type="radio"
                  name={q.id}
                  value={o.id}
                  checked={selected}
                  onChange={() => void choose(o.id)}
                  className="mt-1 size-4 accent-char-900"
                />
                <span className="text-ink">{o.text}</span>
              </label>
            );
          })}
        </fieldset>
        <p className="mt-3 h-5 text-xs text-muted" aria-live="polite">
          {saving === q.id ? (
            <span className="inline-flex items-center gap-1">
              <LoaderCircle className="size-3.5 animate-spin" /> Saving…
            </span>
          ) : answers[q.id] ? (
            "Answer saved"
          ) : null}
        </p>
        {error && <Alert tone="error">{error}</Alert>}
      </Card>

      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => i - 1)} icon={<ArrowLeft className="size-4" />}>
          Back
        </Button>
        {index < questions.length - 1 ? (
          <Button variant="dark" onClick={() => setIndex((i) => i + 1)}>
            Next <ArrowRight className="size-4" aria-hidden />
          </Button>
        ) : (
          <Button variant="primary" disabled={!allAnswered || saving !== null} onClick={() => setConfirm(true)} icon={<Send className="size-4" />}>
            Submit
          </Button>
        )}
      </div>
      {index === questions.length - 1 && !allAnswered && (
        <p className="text-right text-sm text-muted">Answer every question to submit ({questions.length - answered} left).</p>
      )}

      <ConfirmDialog
        open={confirm}
        title="Submit your answers?"
        body={<p>You can't change your answers after submitting. Your score is saved either way.</p>}
        confirmLabel="Submit"
        busy={submitting}
        error={submitError}
        onConfirm={submit}
        onCancel={() => setConfirm(false)}
      />
    </div>
  );
}

type Mode = { kind: "intro" } | { kind: "quiz"; attempt: AttemptPayload } | { kind: "result"; result: SubmitResult } | { kind: "review"; attemptId: string };

export default function Assessment() {
  const { category = "", assessmentId = "" } = useParams();
  const [params] = useSearchParams();
  const reviewId = params.get("review");
  const [mode, setMode] = useState<Mode>(reviewId ? { kind: "review", attemptId: reviewId } : { kind: "intro" });
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  // Reload after a review so the retake button reflects the new state.
  const detail = useLoad(() => fetchMyCategory(category), `${category}:${assessmentId}:${reviewId ?? ""}`);

  useEffect(() => {
    setMode(reviewId ? { kind: "review", attemptId: reviewId } : { kind: "intro" });
    setStartError(null);
  }, [reviewId, assessmentId]);

  const item: CertAssessmentItem | CertCheck | undefined =
    detail.data?.assessments.find((a) => a.id === assessmentId) ??
    detail.data?.lessons.find((l) => l.check?.id === assessmentId)?.check ??
    undefined;
  const lesson = detail.data?.lessons.find((l) => l.check?.id === assessmentId);
  const back = lesson ? `/certifications/${category}/lessons/${lesson.id}` : `/certifications/${category}`;

  const start = async () => {
    setStarting(true);
    setStartError(null);
    try {
      setMode({ kind: "quiz", attempt: await startAttempt(assessmentId) });
    } catch (e) {
      setStartError(friendly(e));
    } finally {
      setStarting(false);
    }
  };

  if (mode.kind === "review") {
    return (
      <div className="fade-in mx-auto max-w-3xl">
        <Review attemptId={mode.attemptId} categoryId={category} />
      </div>
    );
  }
  if (mode.kind === "result") {
    return (
      <div className="fade-in mx-auto max-w-2xl">
        <Result result={mode.result} categoryId={category} onReview={() => setMode({ kind: "review", attemptId: mode.result.attempt_id })} />
      </div>
    );
  }

  if (detail.loading && !detail.data) return <Spinner label="Loading" />;
  if (detail.error) return <Alert tone="error">{detail.error}</Alert>;
  if (!item) return <Alert tone="error">That assessment isn't part of this category.</Alert>;

  if (mode.kind === "quiz") {
    return (
      <div className="fade-in mx-auto max-w-3xl space-y-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">{KIND_LABEL[item.kind]}</p>
          <h1 className="font-display text-[30px] text-char-900">{item.title}</h1>
        </div>
        <Quiz attempt={mode.attempt} onSubmitted={(result) => setMode({ kind: "result", result })} />
      </div>
    );
  }

  const canStart = item.open_attempt_id || item.state === "available" || item.state === "retake_available";
  const description = "description" in item ? (item as CertAssessmentItem).description : "";

  return (
    <div className="fade-in mx-auto max-w-2xl space-y-5">
      <Link to={back} className="inline-flex items-center gap-1 text-sm font-semibold text-char-700 hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Back
      </Link>
      <Card className="p-6 sm:p-8">
        <div className="mb-4 grid size-12 place-items-center rounded-sm bg-char-50 text-char-700">
          <ClipboardCheck className="size-6" aria-hidden />
        </div>
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">{KIND_LABEL[item.kind]}</p>
        <h1 className="mt-1 font-display text-[30px] leading-tight text-char-900">{item.title}</h1>
        {description && <p className="mt-2 text-[15px] text-muted">{description}</p>}
        <ul className="mt-5 space-y-2 text-[15px] text-ink">
          <li>• {item.question_count} multiple-choice questions</li>
          <li>• Pass mark: {item.pass_percent}%</li>
          <li>• Each answer saves as you go, so you can leave and come back</li>
          <li>• If you don't pass, review what you missed, then retake it</li>
        </ul>
        {item.best_score !== null && <p className="mt-4 text-sm text-muted">Your best score so far: {item.best_score}%</p>}

        {startError && (
          <Alert tone="error" className="mt-5">
            {startError}
          </Alert>
        )}

        <div className="mt-6">
          {canStart ? (
            <Button variant="primary" size="lg" loading={starting} onClick={start}>
              {item.open_attempt_id ? "Resume" : item.state === "retake_available" ? "Start retake" : "Start"}
            </Button>
          ) : item.state === "passed" ? (
            <Alert tone="success">You've passed this.</Alert>
          ) : item.state === "review_required" && item.last_attempt_id ? (
            <LinkButton to={`?review=${item.last_attempt_id}`} variant="dark">
              Review missed questions first
            </LinkButton>
          ) : item.state === "awaiting_content" ? (
            <Alert tone="info">Your manager is adding this assessment.</Alert>
          ) : (
            <Alert tone="info">{item.locked_reason ?? "This isn't unlocked yet."}</Alert>
          )}
        </div>
      </Card>
    </div>
  );
}
