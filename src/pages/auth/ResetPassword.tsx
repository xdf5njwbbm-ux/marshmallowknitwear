import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { passwordProblem } from "../../../supabase/functions/_shared/core.ts";
import { AuthLayout } from "../../components/AuthLayout";
import { PasswordField } from "../../components/PasswordField";
import { Alert, Button, Field, Spinner } from "../../components/ui";
import { callFunction, friendly, supabase } from "../../lib/supabase";
import { useHashToken } from "../../lib/useHashToken";
import { useT } from "../../i18n";
import { serverMessage } from "../../i18n/server";

type Check = { valid: true; email: string } | { valid: false; reason: string; message: string };

export default function ResetPassword() {
  const t = useT();
  const token = useHashToken();
  const navigate = useNavigate();
  const [check, setCheck] = useState<Check | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setCheck({ valid: false, reason: "invalid", message: t("This page needs the link from your reset email.") });
      return;
    }
    callFunction<Check>("password-reset", { action: "check", token })
      .then(setCheck)
      .catch((e: Error) => setLoadError(e.message));
  }, [token]);

  if (loadError) {
    return (
      <AuthLayout title={t("Couldn't open your reset link")}>
        <Alert tone="error">{loadError}</Alert>
        <Button className="mt-6 w-full" onClick={() => window.location.reload()}>
          {t("Try again")}
        </Button>
      </AuthLayout>
    );
  }
  if (!check) {
    return (
      <AuthLayout title={t("Checking your link")}>
        <Spinner label={t("Checking your link")} />
      </AuthLayout>
    );
  }
  if (!check.valid) {
    return (
      <AuthLayout title={t("This link can't be used")}>
        <Alert tone="warning">{serverMessage(check.message)}</Alert>
        <div className="mt-6 flex gap-5 text-sm font-semibold">
          <Link to="/forgot-password" className="text-char-700 underline-offset-4 hover:underline">
            {t("Request a new link")}
          </Link>
          <Link to="/sign-in" className="text-char-700 underline-offset-4 hover:underline">
            {t("Sign in")}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  const weak = passwordProblem(password, check.email);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (weak || confirm !== password) return;
    setBusy(true);
    setError(null);
    try {
      const { email } = await callFunction<{ ok: true; email: string }>("password-reset", {
        action: "complete",
        token,
        password,
      });
      await supabase.auth.signOut();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        navigate("/sign-in", { replace: true, state: { notice: t("Password updated. Sign in with your new password.") } });
        return;
      }
      navigate("/", { replace: true });
    } catch (err) {
      setError(friendly(err));
      setBusy(false);
    }
  };

  return (
    <AuthLayout title={t("Set a new password")} subtitle={t("Choose a password you don't use anywhere else.")}>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label={t("Email")} value={check.email} readOnly autoComplete="username" />
        <PasswordField
          label={t("New password")}
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          showRules
          error={touched && weak ? serverMessage(weak) : null}
        />
        <PasswordField
          label={t("Confirm new password")}
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          error={(confirm && confirm !== password) || (touched && confirm !== password) ? t("The passwords don't match.") : null}
        />
        {error && <Alert tone="error">{error}</Alert>}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy}>
          {t("Save password and sign in")}
        </Button>
      </form>
    </AuthLayout>
  );
}
