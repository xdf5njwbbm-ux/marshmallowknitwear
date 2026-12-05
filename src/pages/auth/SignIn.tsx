import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../components/AuthLayout";
import { PasswordField } from "../../components/PasswordField";
import { Alert, Button, Field } from "../../components/ui";
import { friendly, supabase } from "../../lib/supabase";

export default function SignIn() {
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

  return (
    <AuthLayout title="Sign in" subtitle="Welcome back. Pick up your training where you left off.">
      {from.notice && (
        <Alert tone="success" className="mb-5">
          {from.notice}
        </Alert>
      )}
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field
          label="Work email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <PasswordField label="Password" value={password} onChange={setPassword} autoComplete="current-password" />
        {error && <Alert tone="error">{error}</Alert>}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy} disabled={!email || !password}>
          Sign in
        </Button>
      </form>
      <div className="mt-6 flex flex-col gap-2 text-sm">
        <Link to="/forgot-password" className="font-semibold text-char-700 underline-offset-4 hover:underline">
          Forgot your password?
        </Link>
        <span className="text-muted">New here? Use the link in your invitation email.</span>
      </div>
    </AuthLayout>
  );
}
