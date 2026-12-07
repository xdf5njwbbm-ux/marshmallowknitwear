import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useProfile } from "./AuthProvider";
import { AuthLayout } from "../components/AuthLayout";
import { Alert, Button, FullScreenSpinner } from "../components/ui";
import { fetchOnboarding } from "../lib/onboarding";
import { useLoad } from "../lib/useLoad";

/**
 * Employees go through the welcome and introduction pages once, before any training.
 * (The database enforces the same rule, so skipping this screen doesn't unlock anything.)
 */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const { data, error, reload } = useLoad(fetchOnboarding);

  if (error && !data) {
    return (
      <AuthLayout title="Couldn't load your training">
        <Alert tone="error">{error}</Alert>
        <Button className="mt-6 w-full" onClick={() => void reload()}>
          Try again
        </Button>
      </AuthLayout>
    );
  }
  if (!data) return <FullScreenSpinner />;
  if (data.required) return <Navigate to={data.step === "introduction" ? "/welcome/about-you" : "/welcome"} replace />;
  return <>{children}</>;
}

/** The Product Library is open to administrators and to employees who've finished their welcome pages. */
export function LibraryGate({ children }: { children: ReactNode }) {
  const profile = useProfile();
  return profile.role === "employee" ? <OnboardingGate>{children}</OnboardingGate> : <>{children}</>;
}
