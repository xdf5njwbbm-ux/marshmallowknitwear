import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../lib/supabase";
import { apply, getLanguage, PENDING, useLanguage, type Language } from "./index";

type LanguageControl = {
  language: Language;
  changing: boolean;
  setLanguage: (lang: Language) => Promise<void>;
  /** Goes up when the account's saved language catches up with the screen, so pages reload their data. */
  revision: number;
};
const LanguageContext = createContext<LanguageControl | null>(null);

/**
 * Keeps the language in step with the signed-in account and lets the switch change it. Inside <AuthProvider>.
 * Training content is translated by the server for the signed-in person, so a change is saved to the account
 * first; then the pages below reload their data (see <LanguageScope>).
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const language = useLanguage();
  const [changing, setChanging] = useState(false);
  const [revision, setRevision] = useState(0);
  const synced = useRef<string | null>(null);

  useEffect(() => {
    if (!profile) {
      synced.current = null;
      return;
    }
    if (synced.current === profile.id) return;
    synced.current = profile.id;
    const saved: Language = profile.language === "es" ? "es" : "en";
    let pending = false;
    try {
      pending = localStorage.getItem(PENDING) === "1";
      localStorage.removeItem(PENDING);
    } catch {
      pending = false;
    }
    if (pending && saved !== getLanguage()) {
      // Picked on the sign-in page: keep it and save it to the account, then reload the pages so lessons and
      // quizzes (translated by the server for the account's language) arrive in it.
      const lang = getLanguage();
      setChanging(true);
      void (async () => {
        await supabase.rpc("set_my_language", { p_language: lang });
        setChanging(false);
        setRevision((r) => r + 1);
      })();
    } else if (saved !== getLanguage()) {
      apply(saved);
    }
  }, [profile]);

  const setLanguage = useCallback(
    async (lang: Language) => {
      if (lang === getLanguage()) return;
      if (profile) {
        setChanging(true);
        // Save first: the server translates lessons and quizzes for the signed-in person.
        await supabase.rpc("set_my_language", { p_language: lang });
        setChanging(false);
      } else {
        try {
          localStorage.setItem(PENDING, "1");
        } catch {
          // Only this visit, then.
        }
      }
      apply(lang);
    },
    [profile],
  );

  const value = useMemo(() => ({ language, changing, setLanguage, revision }), [language, changing, setLanguage, revision]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguageControl(): LanguageControl {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguageControl must be used inside <LanguageProvider>");
  return ctx;
}

/** Re-mounts the pages when the language changes, so everything (including server content) reloads in it. */
export function LanguageScope({ children }: { children: ReactNode }) {
  const { language, revision } = useLanguageControl();
  return <Fragment key={`${language}-${revision}`}>{children}</Fragment>;
}

