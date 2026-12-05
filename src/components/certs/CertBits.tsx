import { CircleCheck, Clock, Lock, RotateCcw, ShieldCheck, ShieldOff, TriangleAlert, type LucideIcon } from "lucide-react";
import type { CertStatus, ItemState } from "../../lib/certs";
import { STATUS_LABEL } from "../../lib/certs";
import { Badge, cx } from "../ui";

const STATUS_TONE: Record<CertStatus, "green" | "amber" | "red" | "gray" | "navy"> = {
  locked: "gray",
  in_progress: "navy",
  exam_required: "amber",
  failed: "red",
  certified: "green",
  suspended: "red",
};

export function StatusBadge({ status }: { status: CertStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>;
}

/** "Authorized to sell" or "Not authorized". Only a certified status authorizes. */
export function Authorization({ authorized, className }: { authorized: boolean; className?: string }) {
  return authorized ? (
    <span className={cx("inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800", className)}>
      <ShieldCheck className="size-4.5" aria-hidden /> Authorized to sell
    </span>
  ) : (
    <span className={cx("inline-flex items-center gap-1.5 text-sm font-semibold text-muted", className)}>
      <ShieldOff className="size-4.5" aria-hidden /> Not authorized
    </span>
  );
}

export function ProgressBar({ value, total, label }: { value: number; total: number; label: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs font-semibold text-muted">
        <span>{label}</span>
        <span>
          {value} of {total}
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-navy-50"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
      >
        <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const ITEM: Record<ItemState, { label: string; tone: "green" | "amber" | "red" | "gray" | "navy" | "gold"; icon?: LucideIcon }> = {
  locked: { label: "Locked", tone: "gray", icon: Lock },
  available: { label: "Ready", tone: "navy" },
  completed: { label: "Done", tone: "green", icon: CircleCheck },
  passed: { label: "Passed", tone: "green", icon: CircleCheck },
  review_required: { label: "Review misses", tone: "red", icon: TriangleAlert },
  retake_available: { label: "Retake", tone: "amber", icon: RotateCcw },
  awaiting_content: { label: "Coming soon", tone: "gray", icon: Clock },
  preview: { label: "Preview", tone: "gold" },
};

export function ItemBadge({ state }: { state: ItemState }) {
  const { label, tone, icon: Icon } = ITEM[state];
  return (
    <Badge tone={tone}>
      {Icon && <Icon className="mr-1 size-3.5" aria-hidden />}
      {label}
    </Badge>
  );
}
