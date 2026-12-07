import { BookOpen, ChevronLeft, ChevronRight, ClipboardCheck, History, Lock, PartyPopper, ShieldAlert, TriangleAlert } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Authorization, ItemBadge, ProgressBar, StatusBadge } from "../../components/certs/CertBits";
import { Alert, Card, LinkButton, Spinner } from "../../components/ui";
import {
  describeEvent,
  fetchMyCategory,
  KIND_LABEL,
  type CertAssessmentItem,
  type CertCheck,
  type CertDetail,
} from "../../lib/certs";
import { formatDate, formatDateTime } from "../../lib/format";
import { useLoad } from "../../lib/useLoad";
import { QuestionPrompt } from "../../visuals/Visuals";
import { t, useT } from "../../i18n";

/** The button for a check or exam, based on its state. */
export function AssessmentAction({ categoryId, item }: { categoryId: string; item: CertCheck | CertAssessmentItem }) {
  const to = `/certifications/${categoryId}/assessments/${item.id}`;
  if (item.open_attempt_id) return <LinkButton to={to} size="sm" variant="primary">{t("Resume")}</LinkButton>;
  switch (item.state) {
    case "available":
      return <LinkButton to={to} size="sm" variant="primary">{t("Start")}</LinkButton>;
    case "review_required":
      return (
        <LinkButton to={`${to}?review=${item.last_attempt_id}`} size="sm" variant="dark">
          {t("Review misses")}
        </LinkButton>
      );
    case "retake_available":
      return <LinkButton to={to} size="sm" variant="primary">{t("Retake")}</LinkButton>;
    default:
      return null;
  }
}

function Scores({ item }: { item: CertCheck | CertAssessmentItem }) {
  const parts = [t("Pass mark {n}%", { n: item.pass_percent }), t("{n} questions", { n: item.question_count })];
  if (item.best_score !== null) parts.push(t("Best {n}%", { n: item.best_score }));
  return <p className="text-xs text-muted">{parts.join(" · ")}</p>;
}

function Summary({ detail }: { detail: CertDetail }) {
  const t = useT();
  const { counts } = detail;
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={detail.status} />
        <Authorization authorized={detail.authorized} />
      </div>
      {detail.authorized && (
        <Alert tone="success" className="mt-4" title={t("Certified {date}", { date: formatDate(detail.certified_at) })}>
          {t("You're authorized to sell {category} on your own.", { category: detail.category.name.toLowerCase() })}
        </Alert>
      )}
      {detail.suspension && (
        <Alert tone="error" className="mt-4" title={t("Authorization suspended")}>
          {detail.suspension.reason}
        </Alert>
      )}
      {!detail.authorized && detail.blockers.length > 0 && (
        <div className="mt-4 rounded-sm border border-line bg-canvas p-4">
          <p className="flex items-center gap-2 font-semibold text-char-900">
            <Lock className="size-4.5" aria-hidden /> {t("Why you're not authorized yet")}
          </p>
          <ul className="mt-2 space-y-1.5 text-[15px] text-ink">
            {detail.blockers.map((b) => (
              <li key={b} className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-teal-700" aria-hidden />
                {b}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <ProgressBar value={counts.lessons_done} total={counts.lessons_total} label={t("Lessons")} />
        <ProgressBar value={counts.checks_passed} total={counts.checks_total} label={t("Knowledge checks")} />
        <ProgressBar value={counts.exams_passed} total={counts.exams_total} label={t("Exams")} />
      </div>
    </Card>
  );
}

export default function CertCategory() {
  const t = useT();
  const { category = "" } = useParams();
  const { data, error, loading } = useLoad(() => fetchMyCategory(category), category);

  if (loading && !data) return <Spinner label={t("Loading the training")} />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return null;

  const published = data.category.published;

  return (
    <div className="fade-in space-y-6">
      <div>
        <Link to="/home" className="inline-flex items-center gap-1 text-sm font-semibold text-char-700 hover:underline">
          <ChevronLeft className="size-4" aria-hidden /> {t("My Sales Certifications")}
        </Link>
        <h1 className="mt-2 title-rule font-display text-[34px] leading-tight text-char-900 sm:text-[40px]">{data.category.name}</h1>
        <p className="mt-1 text-[15px] text-muted">{data.category.description}</p>
      </div>

      {data.preview_access && (
        <Alert tone="info" title={t("Preview access")}>
          {t("Every lesson, knowledge check and exam is open on this account, in any order, so you can review the training. Certification still needs every lesson, check and exam actually completed and passed.")}
        </Alert>
      )}

      <Summary detail={data} />

      {published && (
        <Card>
          <div className="flex items-center gap-2 border-b border-line px-5 py-4">
            <BookOpen className="size-5 text-char-700" aria-hidden />
            <h2 className="font-display text-2xl text-char-900">{t("Lessons")}</h2>
          </div>
          <ol className="divide-y divide-line">
            {data.lessons.map((l, i) => {
              const open = l.state === "available" || l.state === "completed";
              const inner = (
                <div className="flex gap-4 px-5 py-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-char-50 text-sm font-bold text-char-800">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-char-900">{l.title}</p>
                      <ItemBadge state={l.state} />
                    </div>
                    <p className="text-sm text-muted">
                      {l.content_status === "awaiting_content"
                        ? t("Your manager is adding this lesson.")
                        : `${t("{n} min", { n: l.minutes })} · ${l.summary}`}
                    </p>
                    {l.assigned_reason && (
                      <p className="flex items-start gap-1.5 text-sm font-semibold text-amber-800">
                        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("Assigned again by your manager: {reason}", { reason: l.assigned_reason })}
                      </p>
                    )}
                    {l.check && l.state !== "awaiting_content" && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-sm text-char-800">{t("Knowledge check")}</span>
                        <ItemBadge state={l.check.state} />
                        {l.check.best_score !== null && <span className="text-xs text-muted">{t("Best {n}%", { n: l.check.best_score })}</span>}
                      </div>
                    )}
                  </div>
                  {open && <ChevronRight className="mt-2 size-5 shrink-0 text-muted" aria-hidden />}
                </div>
              );
              return (
                <li key={l.id}>
                  {open ? (
                    <Link to={`/certifications/${data.category.id}/lessons/${l.id}`} className="block hover:bg-char-50/60">
                      {inner}
                    </Link>
                  ) : (
                    inner
                  )}
                </li>
              );
            })}
          </ol>
        </Card>
      )}

      {published && (
        <Card>
          <div className="flex items-center gap-2 border-b border-line px-5 py-4">
            <ClipboardCheck className="size-5 text-char-700" aria-hidden />
            <h2 className="font-display text-2xl text-char-900">{t("Exams")}</h2>
          </div>
          <ul className="divide-y divide-line">
            {data.assessments.map((a) => (
              <li key={a.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-semibold tracking-wider text-muted uppercase">{t(KIND_LABEL[a.kind])}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-char-900">{a.title}</p>
                    <ItemBadge state={a.state} />
                  </div>
                  {a.content_status === "awaiting_content" ? (
                    <p className="text-sm text-muted">{t("Your manager is adding this exam.")}</p>
                  ) : (
                    <Scores item={a} />
                  )}
                  {a.state === "locked" && a.locked_reason && <p className="text-sm text-muted">{a.locked_reason}</p>}
                  {a.assigned_reason && (
                    <p className="flex items-start gap-1.5 text-sm font-semibold text-amber-800">
                      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("Retake required: {reason}", { reason: a.assigned_reason })}
                    </p>
                  )}
                </div>
                <div className="shrink-0">
                  <AssessmentAction categoryId={data.category.id} item={a} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {(data.failed_questions?.length ?? 0) > 0 && (
        <Card>
          <div className="flex items-center gap-2 border-b border-line px-5 py-4">
            <ShieldAlert className="size-5 text-red-700" aria-hidden />
            <h2 className="font-display text-2xl text-char-900">{t("Questions to review")}</h2>
          </div>
          <ul className="divide-y divide-line">
            {data.failed_questions!.map((q, i) => (
              <li key={`${q.attempt_id}-${i}`} className="space-y-1.5 px-5 py-4">
                <p className="text-xs font-semibold tracking-wider text-muted uppercase">{q.assessment_title}</p>
                <QuestionPrompt prompt={q.prompt} className="font-semibold text-char-900" />
                <p className="text-sm text-red-700">{t("Your answer: {answer}", { answer: q.your_answer ?? "—" })}</p>
                <p className="text-sm leading-relaxed text-ink">{q.explanation}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {(data.history?.length ?? 0) > 0 && (
        <Card>
          <details>
            <summary className="flex cursor-pointer items-center gap-2 px-5 py-4 font-display text-2xl text-char-900">
              <History className="size-5 text-char-700" aria-hidden /> {t("Training history")}
            </summary>
            <ul className="divide-y divide-line border-t border-line">
              {data.history!.map((e, i) => (
                <li key={i} className="flex gap-3 px-5 py-3 text-sm">
                  {e.event === "certified" ? (
                    <PartyPopper className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden />
                  ) : (
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-char-600" aria-hidden />
                  )}
                  <div className="min-w-0">
                    <p className="text-ink">{describeEvent(e)}</p>
                    <p className="text-xs text-muted">{formatDateTime(e.created_at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </details>
        </Card>
      )}
    </div>
  );
}
