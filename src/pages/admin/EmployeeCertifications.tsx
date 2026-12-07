import { BookOpen, ChevronLeft, ClipboardList, History, PauseCircle, PlayCircle, RotateCcw } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Authorization, ItemBadge, ProgressBar, StatusBadge } from "../../components/certs/CertBits";
import { Alert, Avatar, Badge, Button, Card, Modal, Spinner, cx } from "../../components/ui";
import {
  assignTraining,
  describeEvent,
  fetchEmployeeCerts,
  KIND_LABEL,
  reinstateCategory,
  requireRetake,
  suspendCategory,
  type AdminCategoryDetail,
} from "../../lib/certs";
import { formatDate, formatDateTime } from "../../lib/format";
import { friendly } from "../../lib/supabase";
import { useLoad } from "../../lib/useLoad";
import { ReasonField } from "./Certifications";
import { useT } from "../../i18n";

type Action =
  | { kind: "suspend" | "reinstate"; category: AdminCategoryDetail }
  | { kind: "retake"; category: AdminCategoryDetail }
  | { kind: "assign"; category: AdminCategoryDetail };

function ActionDialog({
  action,
  employeeId,
  employeeName,
  onClose,
  onDone,
}: {
  action: Action;
  employeeId: string;
  employeeName: string;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const t = useT();
  const cat = action.category;
  const passedItems = [
    ...cat.lessons.filter((l) => l.check?.state === "passed").map((l) => ({ id: l.check!.id, title: t("{title}: knowledge check", { title: l.title }) })),
    ...cat.assessments.filter((a) => a.state === "passed").map((a) => ({ id: a.id, title: a.title })),
  ];
  const lessons = cat.lessons.filter((l) => l.content_status === "published");
  const [reason, setReason] = useState("");
  const [assessment, setAssessment] = useState(passedItems[0]?.id ?? "");
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const titles = {
    suspend: t("Suspend {category}", { category: cat.category.name }),
    reinstate: t("Reinstate {category}", { category: cat.category.name }),
    retake: t("Require a retake"),
    assign: t("Assign training"),
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (action.kind === "suspend") await suspendCategory(employeeId, cat.category.id, reason);
      if (action.kind === "reinstate") await reinstateCategory(employeeId, cat.category.id, reason);
      if (action.kind === "retake") await requireRetake(employeeId, assessment, reason);
      if (action.kind === "assign") await assignTraining(employeeId, picked, reason);
      onDone(
        {
          suspend: t("Suspended {name}'s authorization for {category}.", { name: employeeName, category: cat.category.name }),
          reinstate: t("Reinstated {name} for {category}.", { name: employeeName, category: cat.category.name }),
          retake: t("Retake required. {name} has been notified on their training page.", { name: employeeName }),
          assign: t("Training assigned. {name} will see it on their training page.", { name: employeeName }),
        }[action.kind],
      );
    } catch (err) {
      setError(friendly(err));
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={busy ? () => undefined : onClose} title={titles[action.kind]}>
      <form onSubmit={submit} className="space-y-4">
        {action.kind === "suspend" && (
          <p className="text-[15px] text-muted">
            {t("{name} won't be authorized to sell {category} until you reinstate them. Their training and scores stay as they are.", {
              name: employeeName,
              category: cat.category.name.toLowerCase(),
            })}
          </p>
        )}
        {action.kind === "reinstate" && (
          <p className="text-[15px] text-muted">
            {t("Authorization comes back only if they've still passed every requirement.")}
          </p>
        )}
        {action.kind === "retake" &&
          (passedItems.length ? (
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-char-900">{t("Which passed exam or check")}</span>
              <select
                value={assessment}
                onChange={(e) => setAssessment(e.target.value)}
                className="h-12 w-full rounded-sm border border-line bg-white px-3 text-[16px]"
              >
                {passedItems.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <span className="mt-1.5 block text-sm text-muted">
                {t("Their pass no longer counts, so any certification pauses until they pass it again.")}
              </span>
            </label>
          ) : (
            <Alert tone="info">{t("They haven't passed anything in this category yet.")}</Alert>
          ))}
        {action.kind === "assign" && (
          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-semibold text-char-900">{t("Lessons to redo")}</legend>
            <div className="max-h-56 space-y-1 overflow-y-auto rounded-sm border border-line p-2">
              {lessons.map((l) => (
                <label key={l.id} className="flex items-center gap-3 rounded-sm px-2 py-2 hover:bg-char-50">
                  <input
                    type="checkbox"
                    className="size-4 accent-char-900"
                    checked={picked.includes(l.id)}
                    onChange={(e) => setPicked((p) => (e.target.checked ? [...p, l.id] : p.filter((x) => x !== l.id)))}
                  />
                  <span className="text-[15px]">{l.title}</span>
                </label>
              ))}
            </div>
            <span className="block text-sm text-muted">
              {t("They'll redo each lesson and its knowledge check. Any certification in this category pauses until they do.")}
            </span>
          </fieldset>
        )}
        <ReasonField value={reason} onChange={setReason} label={t("Reason (the employee sees it, and it's saved in the activity log)")} />
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            {t("Cancel")}
          </Button>
          <Button
            type="submit"
            variant={action.kind === "reinstate" ? "primary" : "dark"}
            loading={busy}
            disabled={(action.kind === "retake" && !passedItems.length) || (action.kind === "assign" && !picked.length)}
          >
            {titles[action.kind]}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function CategorySection({ cat, onAction }: { cat: AdminCategoryDetail; onAction: (a: Action) => void }) {
  const t = useT();
  const [open, setOpen] = useState(cat.status !== "locked" || cat.attempts.length > 0);
  const published = cat.category.published;
  return (
    <Card>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full flex-col gap-2 px-5 py-4 text-left sm:flex-row sm:items-center sm:justify-between"
        aria-expanded={open}
      >
        <div>
          <h2 className="font-display text-2xl text-char-900">{cat.category.name}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <StatusBadge status={cat.status} />
            <Authorization authorized={cat.authorized} />
            {cat.certified_at && <span className="text-sm text-muted">{t("Certified {date}", { date: formatDate(cat.certified_at) })}</span>}
          </div>
        </div>
        <span className="text-sm font-semibold text-char-700">{open ? t("Hide") : t("Details")}</span>
      </button>

      {open && (
        <div className="space-y-5 border-t border-line px-5 py-5">
          {!published && <Alert tone="info">{t("This category isn't published yet.")}</Alert>}
          {cat.suspension && (
            <Alert tone="error" title={t("Suspended {date}", { date: formatDate(cat.suspension.suspended_at) })}>
              {cat.suspension.reason}
            </Alert>
          )}
          {published && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <ProgressBar value={cat.counts.lessons_done} total={cat.counts.lessons_total} label={t("Lessons")} />
                <ProgressBar value={cat.counts.checks_passed} total={cat.counts.checks_total} label={t("Knowledge checks")} />
                <ProgressBar value={cat.counts.exams_passed} total={cat.counts.exams_total} label={t("Exams")} />
              </div>
              {!cat.authorized && cat.blockers.length > 0 && (
                <ul className="space-y-1 rounded-sm bg-canvas p-4 text-sm text-ink">
                  {cat.blockers.map((b) => (
                    <li key={b}>• {b}</li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap gap-2">
                {cat.suspension ? (
                  <Button size="sm" variant="primary" icon={<PlayCircle className="size-4" />} onClick={() => onAction({ kind: "reinstate", category: cat })}>
                    {t("Reinstate")}
                  </Button>
                ) : (
                  <Button size="sm" variant="danger" icon={<PauseCircle className="size-4" />} onClick={() => onAction({ kind: "suspend", category: cat })}>
                    {t("Suspend authorization")}
                  </Button>
                )}
                <Button size="sm" variant="outline" icon={<RotateCcw className="size-4" />} onClick={() => onAction({ kind: "retake", category: cat })}>
                  {t("Require a retake")}
                </Button>
                <Button size="sm" variant="outline" icon={<BookOpen className="size-4" />} onClick={() => onAction({ kind: "assign", category: cat })}>
                  {t("Assign training")}
                </Button>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold tracking-wider text-muted uppercase">{t("Requirements")}</h3>
                <ul className="divide-y divide-line rounded-sm border border-line">
                  {cat.lessons.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-sm">
                      <Link to={`/admin/lessons/${l.id}`} className="min-w-0 flex-1 font-semibold text-char-900 hover:underline">
                        {l.title}
                      </Link>
                      <ItemBadge state={l.state} />
                      {l.check && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted">
                          {t("check")} <ItemBadge state={l.check.state} />
                          {l.check.best_score !== null && ` ${l.check.best_score}%`}
                        </span>
                      )}
                    </li>
                  ))}
                  {cat.assessments.map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center gap-2 bg-canvas/60 px-4 py-2.5 text-sm">
                      <span className="min-w-0 flex-1">
                        <span className="text-xs text-muted">{t(KIND_LABEL[a.kind])} · </span>
                        <span className="font-semibold text-char-900">{a.title}</span>
                      </span>
                      <ItemBadge state={a.state} />
                      {a.best_score !== null && <span className="text-xs text-muted">{t("best {n}%", { n: a.best_score })}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {cat.attempts.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold tracking-wider text-muted uppercase">{t("Exam answers and scores")}</h3>
              <ul className="divide-y divide-line rounded-sm border border-line">
                {cat.attempts.map((at) => (
                  <li key={at.id}>
                    <Link to={`/admin/attempts/${at.id}`} className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-sm hover:bg-char-50/60">
                      <span className="min-w-0 flex-1">
                        <span className="font-semibold text-char-900">{at.title}</span>
                        <span className="block text-xs text-muted">
                          {at.submitted_at
                            ? formatDateTime(at.submitted_at)
                            : t("Started {date} · not submitted", { date: formatDateTime(at.started_at) })}
                          {at.cycle !== cat.category.cycle && t(" · earlier training cycle")}
                          {at.invalidated_reason && ` · ${at.invalidated_reason}`}
                        </span>
                      </span>
                      {at.score !== null && (
                        <span className={cx("font-semibold", at.passed ? "text-emerald-800" : "text-red-700")}>{at.score}%</span>
                      )}
                      {at.passed === true && !at.invalidated_at && <Badge tone="green">{t("Passed")}</Badge>}
                      {at.passed === false && !at.invalidated_at && <Badge tone="red">{t("Failed")}</Badge>}
                      {at.invalidated_at && <Badge tone="gray">{t("Superseded")}</Badge>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(cat.assignments.length > 0 || cat.suspensions.length > 0) && (
            <div>
              <h3 className="mb-2 text-sm font-semibold tracking-wider text-muted uppercase">{t("Overrides")}</h3>
              <ul className="space-y-1.5 text-sm">
                {cat.assignments.map((g, i) => (
                  <li key={`g${i}`}>
                    {formatDate(g.assigned_at)}:{" "}
                    {g.kind === "retake"
                      ? t("Retake required for “{title}”, {reason}", { title: g.title, reason: g.reason })
                      : t("Training assigned for “{title}”, {reason}", { title: g.title, reason: g.reason })}{" "}
                    <span className="text-muted">
                      ({g.completed_at ? t("done {date}", { date: formatDate(g.completed_at) }) : t("not done yet")})
                    </span>
                  </li>
                ))}
                {cat.suspensions.map((s, i) => (
                  <li key={`s${i}`}>
                    {formatDate(s.suspended_at)}: {t("Suspended, {reason}", { reason: s.reason })}{" "}
                    <span className="text-muted">
                      (
                      {s.lifted_at
                        ? t("reinstated {date}: {reason}", { date: formatDate(s.lifted_at), reason: s.lift_reason ?? "" })
                        : t("still suspended")}
                      )
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export default function EmployeeCertifications() {
  const t = useT();
  const { id = "" } = useParams();
  const { data, error, loading, reload } = useLoad(() => fetchEmployeeCerts(id), id);
  const [action, setAction] = useState<Action | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (loading && !data) return <Spinner label={t("Loading certifications")} />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return null;
  const emp = data.employee;
  const name = emp.full_name || emp.email;
  const categories = [...data.categories].sort((a, b) => a.category.sort_order - b.category.sort_order);

  return (
    <div className="fade-in space-y-5">
      <Link to="/admin/certifications" className="inline-flex items-center gap-1 text-sm font-semibold text-char-700 hover:underline">
        <ChevronLeft className="size-4" aria-hidden /> {t("Certifications")}
      </Link>
      <div className="flex items-center gap-4">
        <Avatar name={emp.full_name} email={emp.email} size="lg" />
        <div className="min-w-0">
          <h1 className="truncate font-display text-[30px] leading-tight text-char-900">{name}</h1>
          <p className="truncate text-sm text-muted">
            {emp.email}
            {emp.status === "deactivated" && t(" · account deactivated")}
          </p>
          <Link to={`/admin/employees/${emp.id}`} className="text-sm font-semibold text-char-700 hover:underline">
            {t("Account details")}
          </Link>
        </div>
      </div>

      {notice && <Alert tone="success">{notice}</Alert>}

      <div className="space-y-4">
        {categories.map((cat) => (
          <CategorySection key={cat.category.id} cat={cat} onAction={setAction} />
        ))}
      </div>

      <Card>
        <div className="flex items-center gap-2 border-b border-line px-5 py-4">
          <History className="size-5 text-char-700" aria-hidden />
          <h2 className="font-display text-2xl text-char-900">{t("Complete training history")}</h2>
        </div>
        {data.history.length === 0 ? (
          <p className="flex items-center gap-2 px-5 py-6 text-sm text-muted">
            <ClipboardList className="size-4" aria-hidden /> {t("No training activity yet.")}
          </p>
        ) : (
          <ul className="max-h-[32rem] divide-y divide-line overflow-y-auto">
            {data.history.map((e, i) => (
              <li key={i} className="flex gap-3 px-5 py-3 text-sm">
                <span className={cx("mt-2 size-1.5 shrink-0 rounded-full", e.by_admin ? "bg-sand-500" : "bg-char-600")} aria-hidden />
                <div className="min-w-0">
                  <p className="text-ink">
                    <span className="font-semibold">
                      {categories.find((c) => c.category.id === e.category_id)?.category.name ?? e.category_id}:
                    </span>{" "}
                    {describeEvent(e)}
                    {e.by_admin && <span className="text-muted">{t(" (by you)")}</span>}
                  </p>
                  <p className="text-xs text-muted">{formatDateTime(e.created_at)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {action && (
        <ActionDialog
          action={action}
          employeeId={emp.id}
          employeeName={name}
          onClose={() => setAction(null)}
          onDone={(message) => {
            setNotice(message);
            setAction(null);
            void reload();
          }}
        />
      )}
    </div>
  );
}
