import { ChevronLeft, CircleCheck, CircleX } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Alert, Badge, Card, Spinner, cx } from "../../components/ui";
import { fetchAdminAttempt, KIND_LABEL } from "../../lib/certs";
import { formatDateTime } from "../../lib/format";
import { useLoad } from "../../lib/useLoad";
import { QuestionPrompt } from "../../visuals/Visuals";
import { useT } from "../../i18n";

export default function AttemptReview() {
  const t = useT();
  const { id = "" } = useParams();
  const { data, error, loading } = useLoad(() => fetchAdminAttempt(id), id);

  if (loading && !data) return <Spinner label={t("Loading the answers")} />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return null;
  const { attempt, assessment, employee, questions } = data;

  return (
    <div className="fade-in mx-auto max-w-3xl space-y-5">
      <Link
        to={`/admin/employees/${employee.id}/certifications`}
        className="inline-flex items-center gap-1 text-sm font-semibold text-char-700 hover:underline"
      >
        <ChevronLeft className="size-4" aria-hidden /> {employee.full_name || employee.email}
      </Link>

      <Card className="p-5 sm:p-6">
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">{t(KIND_LABEL[assessment.kind])}</p>
        <h1 className="mt-1 font-display text-[30px] text-char-900">{assessment.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          {attempt.score !== null ? (
            <span className="text-lg font-bold text-char-900">{attempt.score}%</span>
          ) : (
            <Badge tone="gray">{t("Not submitted")}</Badge>
          )}
          {attempt.correct !== null && (
            <span className="text-muted">
              {t("{correct} of {total} correct · pass mark {pass}%", {
                correct: attempt.correct,
                total: attempt.total ?? 0,
                pass: attempt.pass_percent ?? 0,
              })}
            </span>
          )}
          {attempt.passed === true && <Badge tone="green">{t("Passed")}</Badge>}
          {attempt.passed === false && <Badge tone="red">{t("Failed")}</Badge>}
        </div>
        <p className="mt-2 text-sm text-muted">
          {attempt.submitted_at
            ? t("Submitted {date}", { date: formatDateTime(attempt.submitted_at) })
            : t("Started {date}", { date: formatDateTime(attempt.started_at) })}
          {attempt.reviewed_at && t(" · employee reviewed it {date}", { date: formatDateTime(attempt.reviewed_at) })}
        </p>
        {attempt.invalidated_reason && (
          <Alert tone="info" className="mt-3">
            {t("No longer counts: {reason}", { reason: attempt.invalidated_reason })}
          </Alert>
        )}
      </Card>

      <ol className="space-y-3">
        {questions.map((q, i) => (
          <li key={q.id}>
            <Card className="p-5">
              <div className="flex items-start gap-3">
                {q.is_correct === true ? (
                  <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-700" aria-label={t("Correct")} />
                ) : q.is_correct === false ? (
                  <CircleX className="mt-0.5 size-5 shrink-0 text-red-700" aria-label={t("Incorrect")} />
                ) : (
                  <span className="mt-0.5 size-5 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-muted">{t("Question {n}", { n: i + 1 })}</p>
                  <QuestionPrompt prompt={q.prompt} className="font-semibold text-char-900" />
                  <ul className="mt-3 space-y-1.5">
                    {q.options.map((o) => {
                      const correct = o.id === q.correct_option;
                      const chosen = o.id === q.chosen_option;
                      return (
                        <li
                          key={o.id}
                          className={cx(
                            "rounded-sm border px-3 py-2 text-sm",
                            correct ? "border-emerald-300 bg-emerald-50" : chosen ? "border-red-300 bg-red-50" : "border-line",
                          )}
                        >
                          {o.text}
                          {correct && <span className="ml-2 text-xs font-semibold text-emerald-800">{t("Correct answer")}</span>}
                          {chosen && <span className="ml-2 text-xs font-semibold text-char-800">{t("Their answer")}</span>}
                        </li>
                      );
                    })}
                  </ul>
                  {q.explanation && <p className="mt-3 text-sm leading-relaxed text-muted">{q.explanation}</p>}
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}
