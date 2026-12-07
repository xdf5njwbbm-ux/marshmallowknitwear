import { useState, type FormEvent } from "react";
import { ExternalLink } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../components/AuthLayout";
import { enter } from "../../components/entrance";
import { PasswordField } from "../../components/PasswordField";
import { Alert, Button, Field } from "../../components/ui";
import { friendly, supabase } from "../../lib/supabase";
import { useT } from "../../i18n";

/** Signed-out visitors can browse the store's online inventory. Only on this page: PublicOnly sends signed-in people on. */
function InventoryLink() {
  const t = useT();
  return (
    <a
      href="https://millyhomefurniture.com/"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-10 items-center gap-2 rounded-[3px] border border-char-900/25 bg-white px-3.5 text-sm font-semibold text-char-900 transition-colors hover:border-teal-700 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
    >
      {t("Click to see inventory")}
      <ExternalLink className="size-4" aria-hidden />
      <span className="sr-only">{t("(opens the Milly Home Furniture website in a new tab)")}</span>
    </a>
  );
}

export default function SignIn() {
  const t = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string; notice?: string } | null) ?? {};
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    setBusy(false);
    if (error) {
      setError(friendly(error));
      return;
    }
    navigate(from.from && from.from !== "/sign-in" ? from.from : "/", { replace: true });
  };

  // Entrance order, top to bottom: the inventory link (1) and the title (2) come first; a notice moves the rest down
  // one. Desktop's left panel (tagline, footer) slots in beside the form at the height where it sits.
  const k = from.notice ? 1 : 0;

  return (
    <AuthLayout
      title={t("Sign in")}
      subtitle={t("Welcome back. Pick up your training where you left off.")}
      corner={<InventoryLink />}
      entrance={{ tagline: 4 + k, footer: 8 + k }}
    >
      {from.notice && (
        <div className="enter-x" style={enter(3)}>
          <Alert tone="success" className="mb-5">
            {from.notice}
          </Alert>
        </div>
      )}
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div className="enter-x" style={enter(3 + k)}>
          <Field
            label={t("Work email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="enter-x" style={enter(4 + k, 5 + k)}>
          <PasswordField label={t("Password")} value={password} onChange={setPassword} autoComplete="current-password" />
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        <div className="enter-x" style={enter(5 + k, 6 + k)}>
          <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy} disabled={!email || !password}>
            {t("Sign in")}
          </Button>
        </div>
      </form>
      <div className="enter-x mt-6 flex flex-col gap-2 text-sm" style={enter(6 + k, 7 + k)}>
        <Link to="/forgot-password" className="font-semibold text-char-700 underline-offset-4 hover:underline">
          {t("Forgot your password?")}
        </Link>
        <span className="font-semibold text-muted">{t("New here? Use the link in your invitation email.")}</span>
      </div>
    </AuthLayout>
  );
}
