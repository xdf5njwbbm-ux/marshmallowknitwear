import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { passwordProblem } from "../../../supabase/functions/_shared/core.ts";
import { AuthLayout } from "../../components/AuthLayout";
import { PasswordField } from "../../components/PasswordField";
import { Alert, Button, Field, Spinner } from "../../components/ui";
import { formatDateTime } from "../../lib/format";
import { callFunction, friendly, supabase } from "../../lib/supabase";
import { useHashToken } from "../../lib/useHashToken";
import { useT } from "../../i18n";
import { serverMessage } from "../../i18n/server";

type Check =
  | { valid: true; email: string; full_name: string; expires_at: string }
  | { valid: false; reason: string; message: string };

export default function AcceptInvite() {
  const t = useT();
  const token = useHashToken();
  const navigate = useNavigate();
  const [check, setCheck] = useState<Check | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setCheck({ valid: false, reason: "invalid", message: t("This page needs the link from your invitation email.") });
      return;
    }
    callFunction<Check>("accept-invite", { action: "check", token })
      .then((result) => {
        setCheck(result);
        if (result.valid) setName(result.full_name);
      })
      .catch((e: Error) => setLoadError(e.message));
  }, [token]);

  if (loadError) {
    return (
      <AuthLayout title={t("Couldn't open your invitation")}>
        <Alert tone="error">{loadError}</Alert>
        <Button className="mt-6 w-full" onClick={() => window.location.reload()}>
          {t("Try again")}
        </Button>
      </AuthLayout>
    );
  }

  if (!check) {
    return (
      <AuthLayout title={t("Opening your invitation")}>
        <Spinner label={t("Checking your link")} />
      </AuthLayout>
    );
  }

  if (!check.valid) {
    return (
      <AuthLayout title={t("This link can't be used")}>
        <Alert tone="warning">{serverMessage(check.message)}</Alert>
        <Link to="/sign-in" className="mt-6 inline-block font-semibold text-char-700 underline-offset-4 hover:underline">
          {t("Go to sign in")}
        </Link>
      </AuthLayout>
    );
  }

  const weak = passwordProblem(password, check.email);
  const mismatch = confirm.length > 0 && confirm !== password;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!name.trim() || weak || confirm !== password) return;
    setBusy(true);
    setError(null);
    try {
      const { email } = await callFunction<{ ok: true; email: string }>("accept-invite", {
        action: "accept",
        token,
        password,
        full_name: name,
      });
      // Someone else may be signed in on this device (e.g. the manager testing). Start clean.
      await supabase.auth.signOut();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        navigate("/sign-in", { replace: true, state: { notice: t("Your account is ready. Sign in with your new password.") } });
        return;
      }
      navigate("/home", { replace: true });
    } catch (err) {
      setError(friendly(err));
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title={t("Create your account")}
      subtitle={t("You've been invited to the Sales Academy. This link works once and expires {date}.", {
        date: formatDateTime(check.expires_at),
      })}
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label={t("Work email")} value={check.email} readOnly autoComplete="username" />
        <Field
          label={t("Your name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          maxLength={120}
          error={touched && !name.trim() ? t("Enter your name.") : null}
          hint={t("Shown to your manager and on your certificates.")}
          required
        />
        <PasswordField
          label={t("Create a password")}
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          showRules
          error={touched && weak ? serverMessage(weak) : null}
        />
        <PasswordField
          label={t("Confirm password")}
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          error={mismatch || (touched && confirm !== password) ? t("The passwords don't match.") : null}
        />
        {error && <Alert tone="error">{error}</Alert>}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy}>
          {t("Create account and start training")}
        </Button>
      </form>
    </AuthLayout>
  );
}
