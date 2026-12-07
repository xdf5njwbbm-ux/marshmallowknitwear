import {
  Armchair,
  BedDouble,
  BedSingle,
  CircleCheck,
  Clock,
  LampDesk,
  Lock,
  RotateCcw,
  ShieldCheck,
  ShieldOff,
  Sofa,
  TriangleAlert,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { CertStatus, ItemState } from "../../lib/certs";
import { STATUS_LABEL } from "../../lib/certs";
import { Badge, cx } from "../ui";
import { msg, t } from "../../i18n";

const STATUS_TONE: Record<CertStatus, "green" | "amber" | "red" | "gray" | "sand"> = {
  locked: "gray",
  in_progress: "sand",
  exam_required: "amber",
  failed: "red",
  certified: "green",
  suspended: "red",
};

export function StatusBadge({ status }: { status: CertStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{t(STATUS_LABEL[status])}</Badge>;
}

/** "Authorized to sell" or "Not authorized". Only a certified status authorizes. */
export function Authorization({ authorized, className }: { authorized: boolean; className?: string }) {
  return authorized ? (
    <span className={cx("inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800", className)}>
      <ShieldCheck className="size-4.5" aria-hidden /> {t("Authorized to sell")}
    </span>
  ) : (
    <span className={cx("inline-flex items-center gap-1.5 text-sm font-semibold text-muted", className)}>
      <ShieldOff className="size-4.5" aria-hidden /> {t("Not authorized")}
    </span>
  );
}

export function ProgressBar({ value, total, label }: { value: number; total: number; label: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs font-semibold text-muted">
        <span>{label}</span>
        <span>{t("{value} of {total}", { value, total })}</span>
      </div>
      <div
        className="h-1 overflow-hidden bg-char-100"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
      >
        <div className="h-full bg-teal-700 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const ITEM: Record<ItemState, { label: string; tone: "green" | "amber" | "red" | "gray" | "sand" | "dark"; icon?: LucideIcon }> = {
  locked: { label: msg("Locked"), tone: "gray", icon: Lock },
  available: { label: msg("Ready"), tone: "sand" },
  completed: { label: msg("Done"), tone: "green", icon: CircleCheck },
  passed: { label: msg("Passed"), tone: "green", icon: CircleCheck },
  review_required: { label: msg("Review misses"), tone: "red", icon: TriangleAlert },
  retake_available: { label: msg("Retake"), tone: "amber", icon: RotateCcw },
  awaiting_content: { label: msg("Coming soon"), tone: "gray", icon: Clock },
  preview: { label: msg("Preview"), tone: "dark" },
};

export function ItemBadge({ state }: { state: ItemState }) {
  const { label, tone, icon: Icon } = ITEM[state];
  return (
    <Badge tone={tone}>
      {Icon && <Icon className="mr-1 size-3" aria-hidden />}
      {t(label)}
    </Badge>
  );
}

const CATEGORY_ICON: Record<string, LucideIcon> = {
  bedroom: BedDouble,
  living_room: Sofa,
  dining_room: UtensilsCrossed,
  mattresses: BedSingle,
  home_office: LampDesk,
  furniture_care: ShieldCheck,
};

/** Line icon for a furniture category, in a thin circle. */
export function CategoryIcon({ id, className }: { id: string; className?: string }) {
  const Icon = CATEGORY_ICON[id] ?? Armchair;
  return (
    <span
      aria-hidden
      className={cx("grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-char-900", className)}
    >
      <Icon className="size-5" strokeWidth={1.5} />
    </span>
  );
}
