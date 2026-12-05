import { Check, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { PASSWORD_MIN } from "../../supabase/functions/_shared/core.ts";
import { cx, Field } from "./ui";

export function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  error,
  showRules = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: "current-password" | "new-password";
  error?: string | null;
  showRules?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const rules = [
    { ok: value.length >= PASSWORD_MIN, text: `At least ${PASSWORD_MIN} characters` },
    { ok: /[A-Za-z]/.test(value) && /[0-9]/.test(value), text: "A letter and a number" },
  ];
  return (
    <div>
      <Field
        label={label}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        error={error}
        required
        trailing={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="rounded-sm p-2.5 text-muted hover:bg-char-50 hover:text-char-900"
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        }
      />
      {showRules && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Password requirements">
          {rules.map((r) => (
            <li key={r.text} className={cx("flex items-center gap-1.5", r.ok ? "text-emerald-700" : "text-muted")}>
              <Check className={cx("size-4", r.ok ? "opacity-100" : "opacity-30")} aria-hidden />
              {r.text}
              <span className="sr-only">{r.ok ? "(done)" : "(not yet)"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
