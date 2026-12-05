import { ShieldCheck, UserX } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { Alert, Button, FullScreenSpinner } from "../components/ui";
import type { Role } from "../lib/types";
import { useAuth } from "./AuthProvider";

export function homeFor(role: Role): string {
  return role === "admin" ? "/admin" : "/home";
}

function Blocked({ deactivated }: { deactivated: boolean }) {
  const { signOut, session } = useAuth();
  return (
    <AuthLayout
      title={deactivated ? "Account deactivated" : "No academy access"}
      subtitle={
        deactivated
          ? "Your Sales Academy account has been turned off. If you think that's a mistake, talk to your manager."
          : `You're signed in as ${session?.user.email ?? "an unknown user"}, but that sign-in isn't linked to a Sales Academy account. Accounts are created from an invitation.`
      }
    >
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 text-navy-800">
        {deactivated ? <UserX className="size-6 shrink-0" /> : <ShieldCheck className="size-6 shrink-0" />}
        <p className="text-sm">Ask your manager to {deactivated ? "reactivate your account" : "send you an invitation"}.</p>
      </div>
      <Button variant="navy" className="mt-6 w-full" onClick={() => void signOut()}>
        Sign out
      </Button>
    </AuthLayout>
  );
}

/** Guards signed-in routes. Pass `role` to limit a route to the admin or to employees. */
export function RequireAuth({ role, children }: { role?: Role; children: ReactNode }) {
  const { loading, session, profile, profileError, signedOutOnPurpose } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpinner />;
  if (!session) {
    // After an expired session, come back to this page once signed in again.
    const state = signedOutOnPurpose ? undefined : { from: location.pathname + location.search };
    return <Navigate to="/sign-in" replace state={state} />;
  }
  if (profileError) {
    return (
      <AuthLayout title="Couldn't load your account">
        <Alert tone="error">{profileError}</Alert>
        <Button className="mt-6 w-full" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </AuthLayout>
    );
  }
  if (!profile) return <Blocked deactivated={false} />;
  if (profile.status !== "active") return <Blocked deactivated />;
  if (role && profile.role !== role) return <Navigate to={homeFor(profile.role)} replace />;
  return <>{children}</>;
}

/** Sign-in pages: skip them when already signed in. */
export function PublicOnly({ children }: { children: ReactNode }) {
  const { loading, session, profile } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (session && profile?.status === "active") return <Navigate to={homeFor(profile.role)} replace />;
  return <>{children}</>;
}

export function RootRedirect() {
  const { loading, session, profile } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (!session) return <Navigate to="/sign-in" replace />;
  if (profile?.status === "active") return <Navigate to={homeFor(profile.role)} replace />;
  return <RequireAuth>{null}</RequireAuth>;
}
