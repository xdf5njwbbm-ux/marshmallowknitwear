import { Check, CircleCheck, Copy, Info, LoaderCircle, Share2, TriangleAlert, X, CircleX } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { initials } from "../lib/format";
import { t } from "../i18n";

export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

type ButtonVariant = "primary" | "dark" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export function buttonClasses(variant: ButtonVariant = "dark", size: ButtonSize = "md", className?: string): string {
  const styles = {
    primary: "bg-teal-700 text-white hover:bg-teal-800",
    dark: "bg-teal-700 text-white hover:bg-teal-800",
    outline: "bg-white text-char-900 border border-char-900/25 hover:border-teal-700 hover:text-teal-800 hover:bg-white",
    ghost: "text-char-800 hover:bg-char-50",
    danger: "bg-white text-red-800 border border-red-300 hover:border-red-700 hover:bg-red-50",
  }[variant];
  const sizes = { sm: "h-9 px-3.5 text-sm gap-1.5", md: "h-11 px-5 text-[15px] gap-2", lg: "h-12 px-6 text-base gap-2" }[size];
  return cx(
    "inline-flex items-center justify-center rounded-[3px] font-semibold tracking-[0.01em] transition-colors disabled:opacity-55",
    styles,
    sizes,
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "dark", size = "md", loading = false, icon, className, children, disabled, type = "button", ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} disabled={disabled || loading} className={buttonClasses(variant, size, className)} {...rest}>
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});

/** A link that looks like a button. */
export function LinkButton({
  to,
  variant = "dark",
  size = "md",
  icon,
  className,
  viewTransition,
  children,
}: {
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  className?: string;
  /** Animate the page change where the browser supports it. */
  viewTransition?: boolean;
  children: ReactNode;
}) {
  return (
    <Link to={to} viewTransition={viewTransition} className={buttonClasses(variant, size, className)}>
      {icon}
      {children}
    </Link>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  trailing?: ReactNode;
};

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, error, trailing, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-char-900">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx(
            "h-12 w-full rounded-[3px] border bg-white px-3.5 text-[16px] text-ink placeholder:text-muted/70 transition-colors",
            "focus:border-teal-700 focus:ring-1 focus:ring-teal-700 focus:outline-none",
            "read-only:bg-char-50 read-only:text-muted",
            error ? "border-red-400" : "border-line",
            trailing ? "pr-12" : "",
          )}
          {...rest}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx("rounded-[3px] border border-line bg-white", className)}>{children}</section>;
}

const badgeTones = {
  green: "bg-emerald-50 text-emerald-900 ring-emerald-700/25",
  amber: "bg-amber-50 text-amber-900 ring-amber-700/25",
  red: "bg-red-50 text-red-800 ring-red-700/25",
  gray: "bg-char-50 text-char-600 ring-char-900/10",
  sand: "bg-sand-100 text-char-800 ring-sand-400/60",
  dark: "bg-teal-700 text-white ring-teal-700",
  gold: "bg-gold-400 text-char-900 ring-gold-500",
};

export function Badge({ tone = "gray", children }: { tone?: keyof typeof badgeTones; children: ReactNode }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-[2px] px-2 py-[3px] text-[10.5px] leading-none font-semibold tracking-[0.1em] whitespace-nowrap uppercase ring-1 ring-inset",
        badgeTones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-10 text-muted">
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      <span className="text-sm">{label ?? t("Loading")}…</span>
    </div>
  );
}

export function FullScreenSpinner() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas">
      <Spinner />
    </div>
  );
}

const alertTones = {
  info: { box: "border-sand-300 bg-sand-100 text-char-800", Icon: Info },
  success: { box: "border-emerald-200 bg-emerald-50 text-emerald-900", Icon: CircleCheck },
  warning: { box: "border-amber-200 bg-amber-50 text-amber-900", Icon: TriangleAlert },
  error: { box: "border-red-200 bg-red-50 text-red-800", Icon: CircleX },
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: keyof typeof alertTones;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const { box, Icon } = alertTones[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cx("flex gap-3 rounded-[3px] border p-3.5 text-sm", box, className)}>
      <Icon className="mt-0.5 size-4.5 shrink-0" aria-hidden />
      <div className="min-w-0 space-y-1 leading-relaxed">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-full border border-line bg-sand-100 text-char-700">{icon}</div>
      <h3 className="font-display text-2xl text-char-900">{title}</h3>
      {children && <div className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="title-rule font-display text-[32px] leading-tight text-char-900 sm:text-[38px]">{title}</h1>
        {subtitle && <p className="mt-3 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Avatar({ name, email, size = "md" }: { name: string; email: string; size?: "sm" | "md" | "lg" }) {
  const dims = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-14 text-lg" }[size];
  return (
    <span
      aria-hidden
      className={cx("grid shrink-0 place-items-center rounded-full bg-teal-700 font-semibold tracking-wider text-white", dims)}
    >
      {initials(name, email)}
    </span>
  );
}

export function Chips<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[3px] border px-3.5 text-sm font-semibold transition-colors",
              active ? "border-teal-700 bg-teal-700 text-white" : "border-line bg-white text-char-800 hover:border-teal-700",
            )}
          >
            {o.label}
            {o.count !== undefined && (
              <span className={cx("rounded-full px-1.5 text-xs", active ? "bg-white/20 text-white" : "bg-char-50")}>
                {o.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.querySelector<HTMLElement>("button, input, [href]")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-char-950/45" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fade-in relative w-full max-w-md rounded-t-md bg-white p-6 pb-safe shadow-2xl sm:rounded-md sm:pb-6"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-[30px] text-char-900">{title}</h2>
          <button onClick={onClose} className="-m-2 rounded-sm p-2 text-muted hover:bg-char-50" aria-label={t("Close")}>
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  danger,
  busy,
  error,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={busy ? () => undefined : onCancel} title={title}>
      <div className="space-y-4 text-[15px] leading-relaxed text-muted">{body}</div>
      {error && (
        <Alert tone="error" className="mt-4">
          {error}
        </Alert>
      )}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={busy}>
          {t("Cancel")}
        </Button>
        <Button
          variant={danger ? "dark" : "primary"}
          className={danger ? "!bg-red-700 hover:!bg-red-800" : undefined}
          loading={busy}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button variant="outline" size="sm" onClick={copy} icon={copied ? <Check className="size-4" /> : <Copy className="size-4" />}>
      {copied ? t("Copied") : (label ?? t("Copy link"))}
    </Button>
  );
}

export function ShareButton({ title, text, url }: { title: string; text: string; url: string }) {
  if (typeof navigator === "undefined" || !("share" in navigator)) return null;
  return (
    <Button
      variant="outline"
      size="sm"
      icon={<Share2 className="size-4" />}
      onClick={() => navigator.share({ title, text, url }).catch(() => undefined)}
    >
      {t("Share")}
    </Button>
  );
}
