import { KeyRound, LogOut, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { passwordProblem } from "../../supabase/functions/_shared/core.ts";
import { useAuth, useProfile } from "../auth/AuthProvider";
import { PasswordField } from "../components/PasswordField";
import { Alert, Badge, Button, Card, Field, PageHeader } from "../components/ui";
import { formatDate } from "../lib/format";
import { friendly, supabase } from "../lib/supabase";
import { useT } from "../i18n";
import { serverMessage } from "../i18n/server";
import { LanguageSwitch } from "../components/LanguageSwitch";

function NameCard() {
  const t = useT();
  const profile = useProfile();
  const { refreshProfile } = useAuth();
  const [name, setName] = useState(profile.full_name);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setMessage({ tone: "error", text: t("Enter your name.") });
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.from("profiles").update({ full_name: name.trim() }).eq("id", profile.id);
    setBusy(false);
    if (error) return setMessage({ tone: "error", text: friendly(error) });
    await refreshProfile();
    setMessage({ tone: "success", text: t("Name saved.") });
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <UserRound className="size-5 text-char-700" aria-hidden />
        <h2 className="font-display text-2xl text-char-900">{t("Profile")}</h2>
      </div>
      <form onSubmit={save} className="space-y-5">
        <Field label={t("Name")} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" />
        <Field
          label={t("Email")}
          value={profile.email}
          readOnly
          hint={profile.role === "admin" ? t("Change it in Supabase: Authentication → Users.") : t("Ask your manager if this needs to change.")}
        />
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <Badge tone={profile.role === "admin" ? "dark" : "sand"}>{profile.role === "admin" ? t("Administrator") : t("Employee")}</Badge>
          <span>{t("Joined {date}", { date: formatDate(profile.created_at) })}</span>
        </div>
        {message && <Alert tone={message.tone}>{message.text}</Alert>}
        <Button type="submit" loading={busy} disabled={name.trim() === profile.full_name}>
          {t("Save name")}
        </Button>
      </form>
    </Card>
  );
}

function PasswordCard() {
  const t = useT();
  const profile = useProfile();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const weak = passwordProblem(password, profile.email);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (weak || password !== confirm) return;
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMessage({ tone: "error", text: friendly(error) });
    setPassword("");
    setConfirm("");
    setTouched(false);
    setMessage({ tone: "success", text: t("Password changed.") });
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <KeyRound className="size-5 text-char-700" aria-hidden />
        <h2 className="font-display text-2xl text-char-900">{t("Change password")}</h2>
      </div>
      <form onSubmit={save} className="space-y-5">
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
        {message && <Alert tone={message.tone}>{message.text}</Alert>}
        <Button type="submit" loading={busy} disabled={!password}>
          {t("Update password")}
        </Button>
      </form>
    </Card>
  );
}

/** English / Español, saved to this account (see i18n/). */
function LanguageCard() {
  const t = useT();
  return (
    <Card className="p-5 sm:p-6 lg:col-span-2">
      <h2 className="font-display text-2xl text-char-900">{t("Language")}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        {t("Lessons, quizzes, the Product Library, menus and the read-aloud voice all switch. Your choice is saved to your account, so it follows you to any device.")}
      </p>
      <LanguageSwitch className="mt-4" />
    </Card>
  );
}

export default function Account() {
  const t = useT();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="fade-in">
      <PageHeader
        title={t("Your account")}
        actions={
          <Button
            variant="outline"
            icon={<LogOut className="size-4" />}
            onClick={async () => {
              await signOut();
              navigate("/sign-in", { replace: true });
            }}
          >
            {t("Sign out")}
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <LanguageCard />
        <NameCard />
        <PasswordCard />
      </div>
    </div>
  );
}
