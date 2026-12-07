import { Award, ChevronRight, Clock, Languages, RefreshCcw } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { StatusBadge } from "../../components/certs/CertBits";
import { Alert, Badge, Button, Card, Chips, EmptyState, LinkButton, Modal, PageHeader, Spinner, cx } from "../../components/ui";
import {
  fetchCertMatrix,
  requireRetraining,
  RETRAINING_KINDS,
  STATUS_LABEL,
  type CertStatus,
  type MatrixData,
  type RetrainingKind,
} from "../../lib/certs";
import { formatDate } from "../../lib/format";
import { friendly } from "../../lib/supabase";
import { useLoad } from "../../lib/useLoad";
import { t, useT } from "../../i18n";
import { shortCategoryName } from "../../lib/certs";

const CELL: Record<CertStatus, string> = {
  locked: "bg-char-50 text-char-600",
  in_progress: "bg-sand-100 text-char-800",
  exam_required: "bg-amber-50 text-amber-800",
  failed: "bg-red-50 text-red-700",
  certified: "bg-emerald-100 text-emerald-900",
  suspended: "bg-red-100 text-red-800",
};

export function ReasonField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-char-900">{label ?? t("Reason (saved in the activity log)")}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        maxLength={500}
        required
        className="w-full rounded-sm border border-line bg-white px-3.5 py-3 text-[16px] text-ink focus:border-teal-700 focus:ring-1 focus:ring-teal-700 focus:outline-none"
      />
    </label>
  );
}

function RetrainingDialog({ category, onClose, onDone }: { category: MatrixData["categories"][number]; onClose: () => void; onDone: (n: number) => void }) {
  const t = useT();
  const [kind, setKind] = useState<RetrainingKind>("product_changes");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await requireRetraining(category.id, kind, reason);
      onDone(r.employees_affected);
    } catch (err) {
      setError(friendly(err));
      setBusy(false);
    }
  };
  return (
    <Modal open onClose={busy ? () => undefined : onClose} title={t("Require retraining: {category}", { category: category.name })}>
      <form onSubmit={submit} className="space-y-4">
        <Alert tone="warning">
          {t("Everyone starts this category's training over, and everyone certified in it loses authorization until they finish again. Past certifications stay in each person's history.")}
        </Alert>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-char-900">{t("Why")}</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as RetrainingKind)}
            className="h-12 w-full rounded-sm border border-line bg-white px-3 text-[16px]"
          >
            {RETRAINING_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {t(k.label)}
              </option>
            ))}
          </select>
        </label>
        <ReasonField value={reason} onChange={setReason} label={t("Details (employees see this)")} />
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            {t("Cancel")}
          </Button>
          <Button type="submit" variant="dark" className="!bg-red-700 hover:!bg-red-800" loading={busy}>
            {t("Require retraining")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

type Show = "active" | "all";

export default function Certifications() {
  const t = useT();
  const { data, error, loading, reload } = useLoad(fetchCertMatrix);
  const navigate = useNavigate();
  const [show, setShow] = useState<Show>("active");
  const [retraining, setRetraining] = useState<MatrixData["categories"][number] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const people = useMemo(
    () => (data?.employees ?? []).filter((p) => show === "all" || p.account_status === "active"),
    [data, show],
  );

  if (loading && !data) return <Spinner label={t("Loading certifications")} />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return null;

  const totals = data.categories.map((c) => ({
    id: c.id,
    certified: (data.employees ?? []).filter((p) => p.account_status === "active" && p.cells[c.id]?.authorized).length,
  }));
  const activeCount = data.employees.filter((p) => p.account_status === "active").length;

  return (
    <div className="fade-in space-y-6">
      <PageHeader
        title={t("Certifications")}
        subtitle={t("Who's authorized to sell each furniture category on their own.")}
        actions={
          <LinkButton to="/admin/translations" variant="outline" size="sm" icon={<Languages className="size-4" aria-hidden />}>
            {t("Spanish translations")}
          </LinkButton>
        }
      />

      {notice && <Alert tone="success">{notice}</Alert>}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.categories.map((c) => (
          <li key={c.id}>
            <Card className="flex h-full flex-col gap-2 p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-[21px] leading-snug text-char-900">{c.name}</h2>
                {c.published ? (
                  <Badge tone="green">{t("Published")}</Badge>
                ) : (
                  <Badge tone="gray">
                    <Clock className="mr-1 size-3.5" aria-hidden /> {t("Not published")}
                  </Badge>
                )}
              </div>
              <p className="flex items-center gap-1.5 text-sm text-ink">
                <Award className="size-4 text-gold-600" aria-hidden />
                {t("{n} of {total} active employees certified", {
                  n: totals.find((x) => x.id === c.id)?.certified ?? 0,
                  total: activeCount,
                })}
              </p>
              {c.published && (
                <p className="text-sm text-muted">
                  {t("{n} lessons", { n: c.lessons })}
                  {c.awaiting > 0 ? t(" · {n} items waiting on store content", { n: c.awaiting }) : ""}
                </p>
              )}
              {c.cycle > 1 && (
                <p className="text-sm text-muted">
                  {t("Retraining required {date}: {reason}", { date: formatDate(c.cycle_started_at), reason: c.cycle_reason ?? "" })}
                </p>
              )}
              {c.awaiting > 0 && c.published && (
                <p className="text-xs text-amber-800">{t("Nobody can be certified in this category until that content is added.")}</p>
              )}
              {c.published && (
                <div className="mt-auto pt-2">
                  <Button size="sm" variant="outline" icon={<RefreshCcw className="size-4" />} onClick={() => setRetraining(c)}>
                    {t("Require retraining")}
                  </Button>
                </div>
              )}
            </Card>
          </li>
        ))}
      </ul>

      <Card>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-2xl text-char-900">{t("Authorization by employee")}</h2>
          <Chips<Show>
            label={t("Which employees")}
            value={show}
            onChange={setShow}
            options={[
              { value: "active", label: t("Active"), count: activeCount },
              { value: "all", label: t("All"), count: data.employees.length },
            ]}
          />
        </div>
        {people.length === 0 ? (
          <EmptyState icon={<Award className="size-7" />} title={t("No employees yet")}>
            {t("Once employees accept their invitations, their certifications show up here.")}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas text-xs font-semibold tracking-wider text-muted uppercase">
                  <th scope="col" className="sticky left-0 z-10 bg-canvas px-5 py-3">
                    {t("Employee")}
                  </th>
                  {data.categories.map((c) => (
                    <th key={c.id} scope="col" className="px-3 py-3">
                      {shortCategoryName(c.name)}
                    </th>
                  ))}
                  <th className="w-8" aria-label={t("Open")} />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {people.map((p) => (
                  <tr
                    key={p.id}
                    className="cursor-pointer hover:bg-char-50/60"
                    onClick={() => navigate(`/admin/employees/${p.id}/certifications`)}
                  >
                    <th scope="row" className="sticky left-0 z-10 bg-white px-5 py-3 text-left font-normal">
                      <Link
                        to={`/admin/employees/${p.id}/certifications`}
                        className="font-semibold text-char-900 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {p.full_name || p.email}
                      </Link>
                      {p.account_status === "deactivated" && <span className="ml-2 text-xs text-muted">{t("(deactivated)")}</span>}
                    </th>
                    {data.categories.map((c) => {
                      const cell = p.cells[c.id];
                      return (
                        <td key={c.id} className="px-3 py-3">
                          <span
                            className={cx("inline-flex rounded-sm px-2 py-1 text-xs font-semibold whitespace-nowrap", CELL[cell.status])}
                            title={cell.certified_at ? t("Certified {date}", { date: formatDate(cell.certified_at) }) : undefined}
                          >
                            {t(STATUS_LABEL[cell.status])}
                          </span>
                        </td>
                      );
                    })}
                    <td className="pr-4">
                      <ChevronRight className="size-4 text-muted" aria-hidden />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3">
          {(Object.keys(STATUS_LABEL) as CertStatus[]).map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
          <span className="text-xs text-muted">{t("Only Certified means authorized to sell.")}</span>
        </div>
      </Card>

      {retraining && (
        <RetrainingDialog
          category={retraining}
          onClose={() => setRetraining(null)}
          onDone={(n) => {
            setNotice(
              n === 1
                ? t("Retraining required for {category}. 1 employee was affected.", { category: retraining.name })
                : t("Retraining required for {category}. {n} employees were affected.", { category: retraining.name, n }),
            );
            setRetraining(null);
            void reload();
          }}
        />
      )}
    </div>
  );
}
