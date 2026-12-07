// English / Español for the whole academy.
//
// Interface text is written in English inside t("..."), and the English is the key: src/i18n/es.ts maps it to
// Spanish. tests/i18n.test.ts finds every t("...") in src/ and fails if one has no Spanish, so new text can't
// slip into Spanish pages untranslated. Training content (lessons, quizzes) comes translated from the database,
// and the Product Library from content/library/store/es/.
//
// Each person's choice is saved on their own profile (public.set_my_language), and on the device so the sign-in
// pages and the next visit open in the same language. Switching never reloads the page.
import { Fragment, useSyncExternalStore, type ReactNode } from "react";
import es from "./es";

export type Language = "en" | "es";
export const LANGUAGES: { code: Language; label: string; short: string }[] = [
  { code: "en", label: "English", short: "EN" },
  { code: "es", label: "Español", short: "ES" },
];

const STORE = "fs-language";
// Set when someone picks a language while signed out, so it's saved to their account when they sign in.
export const PENDING = "fs-language-pending";

function stored(): Language {
  try {
    const v = localStorage.getItem(STORE);
    if (v === "en" || v === "es") return v;
  } catch {
    // Private browsing: fall through to English.
  }
  return "en";
}

let current: Language = stored();
const listeners = new Set<() => void>();
const missing = new Set<string>();
// For the interface tests: interface text that had no Spanish when it was shown.
if (typeof window !== "undefined") (window as unknown as { __i18nMissing?: Set<string> }).__i18nMissing = missing;

/** Switches the interface language now (LanguageProvider saves it to the account). */
export function apply(lang: Language) {
  current = lang;
  try {
    localStorage.setItem(STORE, lang);
  } catch {
    // Not saved on this device; the account still remembers it.
  }
  if (typeof document !== "undefined") document.documentElement.lang = lang;
  listeners.forEach((fn) => fn());
}
if (typeof document !== "undefined") document.documentElement.lang = current;

export function getLanguage(): Language {
  return current;
}

export type Vars = Record<string, string | number>;

const fill = (text: string, vars?: Vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;

/**
 * Marks English text for translation without translating it yet, for labels kept in constants and translated
 * where they're shown with t(label). The translation test reads msg("...") as well as t("...").
 */
export function msg(text: string): string {
  return text;
}

/** Interface text in the current language. Write the English; `{name}` placeholders are filled from `vars`. */
export function t(text: string, vars?: Vars): string {
  if (current === "en") return fill(text, vars);
  const translated = (es as Record<string, string>)[text];
  if (translated === undefined && !missing.has(text)) {
    missing.add(text);
    if (import.meta.env.DEV) console.warn(`[i18n] No Spanish for: ${text}`);
  }
  return fill(translated ?? text, vars);
}

/**
 * Like t(), for text with links or emphasis inside: placeholders can be filled with elements.
 *   <T text="Pass with {score} or higher." vars={{ score: <strong>90%</strong> }} />
 */
export function T({ text, vars }: { text: string; vars: Record<string, ReactNode> }) {
  useLanguage();
  const template = t(text);
  const parts = template.split(/(\{\w+\})/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = /^\{(\w+)\}$/.exec(p);
        return <Fragment key={i}>{m && m[1] in vars ? vars[m[1]] : p}</Fragment>;
      })}
    </>
  );
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** The current language; the component re-renders when it changes. */
export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, getLanguage, getLanguage);
}

/** t(), in a component that re-renders when the language changes. */
export function useT(): typeof t {
  useLanguage();
  return t;
}

/** Locale for Intl formatting. */
export const intlLocale = (lang: Language = current) => (lang === "es" ? "es-US" : "en-US");

/** Spanish translations the interface asked for but doesn't have (for the administrator's report). */
export const missingTranslations = () => [...missing];
