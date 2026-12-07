import { Link } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { Alert } from "../components/ui";
import { useT } from "../i18n";

export function NotFound() {
  const t = useT();
  return (
    <AuthLayout title={t("Page not found")} subtitle={t("That page doesn't exist or has moved.")}>
      <Link to="/" className="font-semibold text-char-700 underline-offset-4 hover:underline">
        {t("Go to the Sales Academy")}
      </Link>
    </AuthLayout>
  );
}

/** Shown when the build is missing its Supabase settings. */
export function SetupNeeded() {
  const t = useT();
  return (
    <AuthLayout title={t("Almost ready")} subtitle={t("The Sales Academy isn't connected to its database yet.")}>
      <Alert tone="info" title={t("For the site administrator")}>
        <p>
          Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (GitHub: Settings → Secrets and
          variables → Actions → Variables, named <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code>), then
          redeploy. The README walks through the full setup.
        </p>
      </Alert>
    </AuthLayout>
  );
}
