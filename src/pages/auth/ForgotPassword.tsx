import { MailCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../../components/AuthLayout";
import { Alert, Button, Field } from "../../components/ui";
import { callFunction } from "../../lib/supabase";

type Result = { ok: boolean; email_configured: boolean };

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setResult(await callFunction<Result>("password-reset", { action: "request", email }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return (
      <AuthLayout title={result.email_configured ? "Check your email" : "Ask your manager"}>
        {result.email_configured ? (
          <div className="rounded-sm border border-line bg-white p-5">
            <MailCheck className="size-7 text-char-700" aria-hidden />
            <p className="mt-3 leading-relaxed text-char-900">
              If <b>{email.trim().toLowerCase()}</b> belongs to an active Sales Academy account, a reset link is on its way.
              It works once and expires in 1 hour.
            </p>
            <p className="mt-3 text-sm text-muted">Nothing arrived after a few minutes? Check spam, or ask your manager.</p>
          </div>
        ) : (
          <Alert tone="info" title="Email isn't set up for the academy yet">
            Your manager can send you a reset link from the admin dashboard (Employees, then your name).
          </Alert>
        )}
        <Link to="/sign-in" className="mt-6 inline-block font-semibold text-char-700 underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Reset your password" subtitle="Enter the email you use for the Sales Academy and we'll send you a reset link.">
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
        {error && <Alert tone="error">{error}</Alert>}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy} disabled={!email.trim()}>
          Send reset link
        </Button>
      </form>
      <Link to="/sign-in" className="mt-6 inline-block text-sm font-semibold text-char-700 underline-offset-4 hover:underline">
        Back to sign in
      </Link>
    </AuthLayout>
  );
}
