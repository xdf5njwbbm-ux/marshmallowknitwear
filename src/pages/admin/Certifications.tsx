import { Award, ChevronRight, Clock, RefreshCcw } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { StatusBadge } from "../../components/certs/CertBits";
import { Alert, Badge, Button, Card, Chips, EmptyState, Modal, PageHeader, Spinner, cx } from "../../components/ui";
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

const CELL: Record<CertStatus, string> = {
  locked: "bg-char-50 text-char-600",
  in_progress: "bg-sand-100 text-char-800",
  exam_required: "bg-amber-50 text-amber-800",
  failed: "bg-red-50 text-red-700",
  certified: "bg-emerald-100 text-emerald-900",
  suspended: "bg-red-100 text-red-800",
};

export function ReasonField({ value, onChange, label = "Reason (saved in the activity log)" }: { value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-char-900">{label}</span>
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
    <Modal open onClose={busy ? () => undefined : onClose} title={`Require retraining: ${category.name}`}>
      <form onSubmit={submit} className="space-y-4">
        <Alert tone="warning">
          Everyone starts this category's training over, and everyone certified in it loses authorization until they
          finish again. Past certifications stay in each person's history.
        </Alert>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-char-900">Why</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as RetrainingKind)}
            className="h-12 w-full rounded-sm border border-line bg-white px-3 text-[16px]"
          >
            {RETRAINING_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </label>
        <ReasonField value={reason} onChange={setReason} label="Details (employees see this)" />
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" className="!bg-red-700 hover:!bg-red-800" loading={busy}>
            Require retraining
          </Button>
        </div>
      </form>
    </Modal>
  );
}

type Show = "active" | "all";

export default function Certifications() {
  const { data, error, loading, reload } = useLoad(fetchCertMatrix);
  const navigate = useNavigate();
  const [show, setShow] = useState<Show>("active");
  const [retraining, setRetraining] = useState<MatrixData["categories"][number] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const people = useMemo(
    () => (data?.employees ?? []).filter((p) => show === "all" || p.account_status === "active"),
    [data, show],
  );

  if (loading && !data) return <Spinner label="Loading certifications" />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return null;

  const totals = data.categories.map((c) => ({
    id: c.id,
    certified: (data.employees ?? []).filter((p) => p.account_status === "active" && p.cells[c.id]?.authorized).length,
  }));
  const activeCount = data.employees.filter((p) => p.account_status === "active").length;

  return (
    <div className="fade-in space-y-6">
      <PageHeader title="Certifications" subtitle="Who's authorized to sell each furniture category on their own." />

      {notice && <Alert tone="success">{notice}</Alert>}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.categories.map((c) => (
          <li key={c.id}>
            <Card className="flex h-full flex-col gap-2 p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-[21px] leading-snug text-char-900">{c.name}</h2>
                {c.published ? (
                  <Badge tone="green">Published</Badge>
                ) : (
                  <Badge tone="gray">
                    <Clock className="mr-1 size-3.5" aria-hidden /> Not published
                  </Badge>
                )}
              </div>
              <p className="flex items-center gap-1.5 text-sm text-ink">
                <Award className="size-4 text-gold-600" aria-hidden />
                {totals.find((t) => t.id === c.id)?.certified ?? 0} of {activeCount} active employees certified
              </p>
              {c.published && (
                <p className="text-sm text-muted">
                  {c.lessons} lessons
                  {c.awaiting > 0 ? ` · ${c.awaiting} items waiting on store content` : ""}
                </p>
              )}
              {c.cycle > 1 && (
                <p className="text-sm text-muted">
                  Retraining required {formatDate(c.cycle_started_at)}: {c.cycle_reason}
                </p>
              )}
              {c.awaiting > 0 && c.published && (
                <p className="text-xs text-amber-800">Nobody can be certified in this category until that content is added.</p>
              )}
              {c.published && (
                <div className="mt-auto pt-2">
                  <Button size="sm" variant="outline" icon={<RefreshCcw className="size-4" />} onClick={() => setRetraining(c)}>
                    Require retraining
                  </Button>
                </div>
              )}
            </Card>
          </li>
        ))}
      </ul>

      <Card>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-2xl text-char-900">Authorization by employee</h2>
          <Chips<Show>
            label="Which employees"
            value={show}
            onChange={setShow}
            options={[
              { value: "active", label: "Active", count: activeCount },
              { value: "all", label: "All", count: data.employees.length },
            ]}
          />
        </div>
        {people.length === 0 ? (
          <EmptyState icon={<Award className="size-7" />} title="No employees yet">
            Once employees accept their invitations, their certifications show up here.
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas text-xs font-semibold tracking-wider text-muted uppercase">
                  <th scope="col" className="sticky left-0 z-10 bg-canvas px-5 py-3">
                    Employee
                  </th>
                  {data.categories.map((c) => (
                    <th key={c.id} scope="col" className="px-3 py-3">
                      {c.name.replace(/ Furniture$| and Occasional Furniture$| and Bedding$/, "")}
                    </th>
                  ))}
                  <th className="w-8" aria-label="Open" />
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
                      {p.account_status === "deactivated" && <span className="ml-2 text-xs text-muted">(deactivated)</span>}
                    </th>
                    {data.categories.map((c) => {
                      const cell = p.cells[c.id];
                      return (
                        <td key={c.id} className="px-3 py-3">
                          <span
                            className={cx("inline-flex rounded-sm px-2 py-1 text-xs font-semibold whitespace-nowrap", CELL[cell.status])}
                            title={cell.certified_at ? `Certified ${formatDate(cell.certified_at)}` : undefined}
                          >
                            {STATUS_LABEL[cell.status]}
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
          <span className="text-xs text-muted">Only Certified means authorized to sell.</span>
        </div>
      </Card>

      {retraining && (
        <RetrainingDialog
          category={retraining}
          onClose={() => setRetraining(null)}
          onDone={(n) => {
            setNotice(`Retraining required for ${retraining.name}. ${n} ${n === 1 ? "employee was" : "employees were"} affected.`);
            setRetraining(null);
            void reload();
          }}
        />
      )}
    </div>
  );
}
