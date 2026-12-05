import { Link } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { Alert } from "../components/ui";

export function NotFound() {
  return (
    <AuthLayout title="Page not found" subtitle="That page doesn't exist or has moved.">
      <Link to="/" className="font-semibold text-char-700 underline-offset-4 hover:underline">
        Go to the Sales Academy
      </Link>
    </AuthLayout>
  );
}

/** Shown when the build is missing its Supabase settings. */
export function SetupNeeded() {
  return (
    <AuthLayout title="Almost ready" subtitle="The Sales Academy isn't connected to its database yet.">
      <Alert tone="info" title="For the site administrator">
        <p>
          Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (GitHub: Settings → Secrets and
          variables → Actions → Variables, named <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code>), then
          redeploy. The README walks through the full setup.
        </p>
      </Alert>
    </AuthLayout>
  );
}
