import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase";
import type { Profile } from "../lib/types";

type AuthState = {
  /** True until the stored session (and its profile) has been checked. */
  loading: boolean;
  session: Session | null;
  /** null when signed out, or signed in without an academy account. */
  profile: Profile | null;
  profileError: string | null;
  /** True after the person pressed Sign out (as opposed to their session expiring). */
  signedOutOnPurpose: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileFor, setProfileFor] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [signedOutOnPurpose, setSignedOutOnPurpose] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionChecked(true);
    });
    // Keep this callback synchronous: calling Supabase inside it can deadlock the auth client.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setSessionChecked(true);
      if (next) setSignedOutOnPurpose(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  const loadProfile = useCallback(async (id: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, status, created_at, language")
      .eq("id", id)
      .maybeSingle();
    setProfileError(error ? error.message : null);
    setProfile((data as Profile | null) ?? null);
    setProfileFor(id);
  }, []);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setProfileFor(null);
      return;
    }
    void loadProfile(userId);
  }, [userId, loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (userId) await loadProfile(userId);
  }, [userId, loadProfile]);

  // Re-check the account when the app comes back into view, so a deactivation takes effect
  // without waiting for a reload.
  useEffect(() => {
    if (!userId) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") void loadProfile(userId);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [userId, loadProfile]);

  const signOut = useCallback(async () => {
    setSignedOutOnPurpose(true);
    await supabase.auth.signOut();
    setProfile(null);
    setProfileFor(null);
  }, []);

  const loading = !sessionChecked || (userId !== null && profileFor !== userId);

  return (
    <AuthContext.Provider value={{ loading, session, profile, profileError, signedOutOnPurpose, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/** The signed-in profile. Only use inside routes guarded by <RequireAuth>. */
export function useProfile(): Profile {
  const { profile } = useAuth();
  if (!profile) throw new Error("useProfile used outside a signed-in route");
  return profile;
}
