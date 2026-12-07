import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useProfile } from "./AuthProvider";
import { AuthLayout } from "../components/AuthLayout";
import { Alert, Button, FullScreenSpinner } from "../components/ui";
import { fetchOnboarding } from "../lib/onboarding";
import { useLoad } from "../lib/useLoad";
import { useT } from "../i18n";

/**
 * Training (lessons, exams, the library) opens once an employee has finished the Introduction. Until then these pages
 * send them to My Sales Certifications, where the Introduction is the first step. (The database enforces the same
 * rule, so getting past this screen doesn't unlock anything.)
 */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const t = useT();
  const { data, error, reload } = useLoad(fetchOnboarding);

  if (error && !data) {
    return (
      <AuthLayout title={t("Couldn't load your training")}>
        <Alert tone="error">{error}</Alert>
        <Button className="mt-6 w-full" onClick={() => void reload()}>
          {t("Try again")}
        </Button>
      </AuthLayout>
    );
  }
  if (!data) return <FullScreenSpinner />;
  if (data.required) return <Navigate to="/home" replace state={{ introFirst: true }} />;
  return <>{children}</>;
}

/** The Product Library is open to administrators and to employees who've finished the Introduction. */
export function LibraryGate({ children }: { children: ReactNode }) {
  const profile = useProfile();
  return profile.role === "employee" ? <OnboardingGate>{children}</OnboardingGate> : <>{children}</>;
}
