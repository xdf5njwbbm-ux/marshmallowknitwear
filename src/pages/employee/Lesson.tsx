import { ArrowLeft, ArrowRight, CircleCheck, Clock, Lock, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ItemBadge } from "../../components/certs/CertBits";
import { Markdown } from "../../components/Markdown";
import { Narrated } from "../../narration/Narrated";
import { Alert, Button, Card, LinkButton, Spinner } from "../../components/ui";
import { completeLesson, fetchLesson } from "../../lib/certs";
import { friendly } from "../../lib/supabase";
import { useLoad } from "../../lib/useLoad";
import { AssessmentAction } from "./CertCategory";

export default function Lesson() {
  const { lessonId = "" } = useParams();
  const navigate = useNavigate();
  // Set when the employee arrives straight from finishing onboarding.
  const welcomed = Boolean((useLocation().state as { welcome?: boolean } | null)?.welcome);
  const { data, error, loading, reload } = useLoad(() => fetchLesson(lessonId), lessonId);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (loading && !data) return <Spinner label="Loading the lesson" />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return null;

  const { lesson, category, preview } = data;
  const base = preview ? "/admin/lessons" : `/certifications/${category.id}/lessons`;
  const back = preview ? "/admin/certifications" : `/certifications/${category.id}`;

  const finish = async () => {
    setBusy(true);
    setActionError(null);
    try {
      await completeLesson(lesson.id);
      await reload();
    } catch (e) {
      setActionError(friendly(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fade-in mx-auto max-w-3xl space-y-6">
      <div>
        <Link to={back} className="inline-flex items-center gap-1 text-sm font-semibold text-char-700 hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> {category.name}
        </Link>
        <p className="mt-3 text-xs font-semibold tracking-wider text-muted uppercase">
          Lesson {data.position} of {data.total}
        </p>
        <h1 className="mt-1 title-rule font-display text-[34px] leading-tight text-char-900 sm:text-[40px]">
          {lesson.title}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" aria-hidden /> {lesson.minutes} min
          </span>
          <ItemBadge state={data.state} />
        </div>
      </div>

      {welcomed && !preview && (
        <Alert tone="success" title="Welcome aboard! Your training starts here.">
          Thanks for introducing yourself. This is your first lesson. Your progress saves automatically, and you can see
          every category under My training.
        </Alert>
      )}
      {preview && <Alert tone="info">Administrator preview. Nothing you do here counts as progress.</Alert>}
      {data.assigned_reason && (
        <Alert tone="warning" title="Your manager assigned this lesson again">
          {data.assigned_reason}
        </Alert>
      )}

      <Narrated title={lesson.title} label="lesson">
        <Card className="px-5 py-6 sm:px-8 sm:py-8">
          {lesson.content_status === "awaiting_content" ? (
            <Alert tone="info" title="Coming soon">
              Your manager is adding this lesson. {lesson.awaiting_note}
            </Alert>
          ) : lesson.body ? (
            <>
              {lesson.summary && <p className="mb-6 text-lg leading-relaxed text-muted">{lesson.summary}</p>}
              <Markdown source={lesson.body} />
            </>
          ) : (
            <div className="flex items-start gap-3 text-muted">
              <Lock className="mt-0.5 size-5 shrink-0" aria-hidden />
              <p>Finish the earlier lessons and their knowledge checks to open this one.</p>
            </div>
          )}
        </Card>
      </Narrated>

      {!preview && data.state === "available" && (
        <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-ink">Read it all? Mark the lesson done, then take its knowledge check.</p>
          <Button variant="primary" loading={busy} onClick={finish} icon={<CircleCheck className="size-4.5" />}>
            Mark lesson complete
          </Button>
        </Card>
      )}
      {actionError && <Alert tone="error">{actionError}</Alert>}

      {!preview && data.state === "completed" && data.check && (
        <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="flex items-center gap-2 font-semibold text-char-900">
              Knowledge check <ItemBadge state={data.check.state} />
            </p>
            <p className="text-sm text-muted">
              {data.check.question_count} questions · pass mark {data.check.pass_percent}%
              {data.check.best_score !== null ? ` · best ${data.check.best_score}%` : ""}
            </p>
            {data.check.state === "passed" && data.next_id && (
              <p className="text-sm text-emerald-800">Passed. The next lesson is open.</p>
            )}
          </div>
          <AssessmentAction categoryId={category.id} item={data.check} />
        </Card>
      )}

      {data.state === "locked" && !preview && (
        <Alert tone="warning">
          <span className="inline-flex items-center gap-1.5">
            <TriangleAlert className="size-4" aria-hidden /> This lesson unlocks after the ones before it.
          </span>
        </Alert>
      )}

      <nav className="flex items-center justify-between gap-3" aria-label="Lessons">
        {data.prev_id ? (
          <Button
            variant="outline"
            icon={<ArrowLeft className="size-4" />}
            onClick={() => navigate(`${base}/${data.prev_id}`)}
          >
            Previous
          </Button>
        ) : (
          <span />
        )}
        {data.next_id ? (
          <LinkButton to={`${base}/${data.next_id}`} variant="outline">
            Next lesson <ArrowRight className="size-4" aria-hidden />
          </LinkButton>
        ) : (
          <LinkButton to={back} variant="outline">
            Back to {preview ? "certifications" : "the category"}
          </LinkButton>
        )}
      </nav>
    </div>
  );
}
