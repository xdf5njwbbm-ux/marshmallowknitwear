import { getLanguage, intlLocale, t } from "../i18n";

// Formatters for each language, made on first use.
const cache = new Map<string, Intl.DateTimeFormat | Intl.RelativeTimeFormat>();
function fmt<K extends "dateTime" | "dateOnly" | "relative">(kind: K) {
  const lang = getLanguage();
  const id = `${kind}:${lang}`;
  let f = cache.get(id);
  if (!f) {
    const locale = intlLocale(lang);
    f =
      kind === "relative"
        ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
        : new Intl.DateTimeFormat(
            locale,
            kind === "dateTime"
              ? { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }
              : { month: "short", day: "numeric", year: "numeric" },
          );
    cache.set(id, f);
  }
  return f as K extends "relative" ? Intl.RelativeTimeFormat : Intl.DateTimeFormat;
}

export function formatDateTime(iso: string | null | undefined): string {
  return iso ? fmt("dateTime").format(new Date(iso)) : "—";
}

export function formatDate(iso: string | null | undefined): string {
  return iso ? fmt("dateOnly").format(new Date(iso)) : "—";
}

/** "3 hours ago", "in 2 days", "yesterday". */
export function fromNow(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return t("never");
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const abs = Math.abs(seconds);
  const relative = fmt("relative");
  if (abs < 45) return t("just now");
  if (abs < 3600) return relative.format(Math.round(seconds / 60), "minute");
  if (abs < 86_400) return relative.format(Math.round(seconds / 3600), "hour");
  if (abs < 86_400 * 30) return relative.format(Math.round(seconds / 86_400), "day");
  return formatDate(iso);
}

export function firstName(fullName: string, fallback = t("there")): string {
  return fullName.trim().split(/\s+/)[0] || fallback;
}

export function initials(fullName: string, email: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return email.slice(0, 2).toUpperCase();
}

export function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return t("Good morning");
  if (hour < 17) return t("Good afternoon");
  return t("Good evening");
}
