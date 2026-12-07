import { HeartHandshake } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { fetchIntroduction, QUESTIONS, type IntroProgress } from "../../lib/onboarding";
import { formatDate, formatDateTime } from "../../lib/format";
import { useLoad } from "../../lib/useLoad";
import { Alert, Badge, Card, EmptyState, Spinner, cx } from "../ui";
import { msg, t } from "../../i18n";

// Short headings for the admin view, in the order the employee answered.
const LABELS: Record<string, string> = {
  about_me: msg("About them"),
  hobbies: msg("Two favorite hobbies"),
  days_off: msg("On their days off"),
  passions: msg("Passions and interests"),
  fun_fact: msg("Fun fact"),
  looking_forward: msg("Looking forward to"),
};

export function IntroStatusBadge({ status, answered, short }: { status: IntroProgress; answered?: number; short?: boolean }) {
  if (status === "complete") return <Badge tone="green">{short ? t("Complete") : t("Onboarding complete")}</Badge>;
  if (status === "in_progress") {
    return (
      <Badge tone="sand">
        {answered !== undefined ? t("In progress · {n} of 6", { n: answered }) : t("In progress")}
      </Badge>
    );
  }
  return <Badge tone="gray">{t("Not started")}</Badge>;
}

/** The employee's answers from onboarding, for the owner to read on their profile. */
export function PersonalIntroduction({ userId, name }: { userId: string; name: string }) {
  const { data, error, loading } = useLoad(() => fetchIntroduction(userId), userId);
  const { hash } = useLocation();

  // Links from the Onboarding page jump straight here once the answers have loaded.
  useEffect(() => {
    if (data && hash === "#introduction") document.getElementById("introduction")?.scrollIntoView({ block: "start" });
  }, [data, hash]);

  return (
    <Card>
      <div id="introduction" className="flex scroll-mt-24 flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-display text-2xl text-char-900">{t("Personal Introduction")}</h2>
          {data?.completed_at && (
            <p className="mt-0.5 text-sm text-muted">{t("Completed onboarding {date}", { date: formatDate(data.completed_at) })}</p>
          )}
        </div>
        {data && <IntroStatusBadge status={data.status} answered={data.answered} />}
      </div>

      {loading && !data ? (
        <Spinner />
      ) : error ? (
        <div className="p-5">
          <Alert tone="error">{error}</Alert>
        </div>
      ) : data?.status === "complete" && data.answers ? (
        <dl className="grid gap-px bg-line sm:grid-cols-2">
          {QUESTIONS.map((q) => (
            <div key={q.key} className={cx("bg-white px-5 py-5 sm:px-6", (q.key === "about_me" || q.key === "looking_forward") && "sm:col-span-2")}>
              <dt className="eyebrow text-gold-700">{t(LABELS[q.key])}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed whitespace-pre-line text-char-900">{data.answers?.[q.key]}</dd>
            </div>
          ))}
          <div className="bg-white px-5 py-3 text-xs text-muted sm:col-span-2 sm:px-6">
            {t("Submitted {date}", { date: formatDateTime(data.completed_at) })}
          </div>
        </dl>
      ) : (
        <EmptyState icon={<HeartHandshake className="size-7" />} title={data?.status === "in_progress" ? t("Still introducing themselves") : t("Not started yet")}>
          {data?.status === "in_progress"
            ? t("{name} has answered {answered} of {total} questions. Their answers appear here once they submit.", {
                name,
                answered: data.answered,
                total: data.total,
              })
            : t("{name} will start with the Introduction (the welcome video and a few questions) at the top of My Sales Certifications.", { name })}
        </EmptyState>
      )}
    </Card>
  );
}
