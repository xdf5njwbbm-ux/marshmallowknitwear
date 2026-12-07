import { BookOpen, ChevronLeft, Clock, KeyRound, Pencil, UserCheck, UserX } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { IssuedLinkPanel } from "../../components/admin/IssuedLinkPanel";
import { PersonalIntroduction } from "../../components/admin/PersonalIntroduction";
import { Alert, Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, Field, LinkButton, Modal, Spinner } from "../../components/ui";
import { describeActivity, fetchActivity, fetchDirectory, renameEmployee, sendResetLink, setEmployeeActive } from "../../lib/admin";
import { formatDate, formatDateTime, fromNow } from "../../lib/format";
import { friendly } from "../../lib/supabase";
import type { DirectoryEntry, IssuedLink } from "../../lib/types";
import { useLoad } from "../../lib/useLoad";
import { T, useT } from "../../i18n";

function RenameDialog({ person, onClose, onSaved }: { person: DirectoryEntry; onClose: () => void; onSaved: () => void }) {
  const t = useT();
  const [name, setName] = useState(person.full_name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError(t("Enter a name."));
    setBusy(true);
    try {
      await renameEmployee(person.id, name.trim());
      onSaved();
    } catch (err) {
      setError(friendly(err));
      setBusy(false);
    }
  };
  return (
    <Modal open onClose={onClose} title={t("Edit name")}>
      <form onSubmit={save} className="space-y-4">
        <Field label={t("Name")} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            {t("Cancel")}
          </Button>
          <Button type="submit" loading={busy}>
            {t("Save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function EmployeeDetail() {
  const t = useT();
  const { id = "" } = useParams();
  const directory = useLoad(fetchDirectory);
  const person = directory.data?.find((p) => p.id === id && p.role === "employee");
  const activity = useLoad(
    () => (person ? fetchActivity({ person: { id: person.id, email: person.email } }) : Promise.resolve([])),
    person?.id,
  );

  const [issued, setIssued] = useState<(IssuedLink & { expires_at: string }) | null>(null);
  const [resetBusy, setResetBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [toggleBusy, setToggleBusy] = useState(false);
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);

  if (!directory.data && directory.loading) return <Spinner />;
  if (directory.error) return <Alert tone="error">{directory.error}</Alert>;
  if (!person) {
    return (
      <Card>
        <EmptyState icon={<UserX className="size-7" />} title={t("Employee not found")}>
          <Link to="/admin/employees" className="font-semibold text-char-700 underline">
            {t("Back to employees")}
          </Link>
        </EmptyState>
      </Card>
    );
  }

  const active = person.status === "active";

  const reset = async () => {
    setResetBusy(true);
    setActionError(null);
    try {
      setIssued(await sendResetLink(person.id));
      void activity.reload();
    } catch (err) {
      setActionError(friendly(err));
    } finally {
      setResetBusy(false);
    }
  };

  const toggle = async () => {
    setToggleBusy(true);
    setToggleError(null);
    try {
      await setEmployeeActive(person.id, !active);
      setConfirming(false);
      setIssued(null);
      await directory.reload();
      void activity.reload();
    } catch (err) {
      setToggleError(friendly(err));
    } finally {
      setToggleBusy(false);
    }
  };

  return (
    <div className="fade-in space-y-6">
      <Link to="/admin/employees" className="inline-flex items-center gap-1 text-sm font-semibold text-char-700 hover:underline">
        <ChevronLeft className="size-4" /> {t("Employees")}
      </Link>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Avatar name={person.full_name} email={person.email} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[32px] leading-tight text-char-900 sm:text-[38px]">{person.full_name || person.email}</h1>
              <Badge tone={active ? "green" : "gray"}>{active ? t("active") : t("deactivated")}</Badge>
              <button
                onClick={() => setRenaming(true)}
                className="rounded-sm p-1.5 text-muted hover:bg-char-50 hover:text-char-900"
                aria-label={t("Edit name")}
              >
                <Pencil className="size-4" />
              </button>
            </div>
            <p className="mt-0.5 break-all text-muted">{person.email}</p>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted">{t("Joined")}</dt>
                <dd className="font-semibold text-char-900">{formatDate(person.created_at)}</dd>
              </div>
              <div>
                <dt className="text-muted">{t("Last sign-in")}</dt>
                <dd className="font-semibold text-char-900" title={formatDateTime(person.last_sign_in_at)}>
                  {fromNow(person.last_sign_in_at)}
                </dd>
              </div>
              {!active && (
                <div>
                  <dt className="text-muted">{t("Deactivated")}</dt>
                  <dd className="font-semibold text-char-900">{formatDate(person.deactivated_at)}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-2 border-t border-line pt-5 sm:flex-row">
          {active && (
            <Button variant="outline" icon={<KeyRound className="size-4" />} loading={resetBusy} onClick={reset}>
              {t("Send password reset link")}
            </Button>
          )}
          <Button
            variant={active ? "danger" : "primary"}
            icon={active ? <UserX className="size-4" /> : <UserCheck className="size-4" />}
            onClick={() => {
              setToggleError(null);
              setConfirming(true);
            }}
          >
            {active ? t("Deactivate account") : t("Reactivate account")}
          </Button>
        </div>
        {actionError && <Alert tone="error" className="mt-4">{actionError}</Alert>}
        {issued && (
          <div className="mt-4">
            <IssuedLinkPanel
              kind="reset"
              email={person.email}
              link={issued.link}
              delivery={issued.email}
              expiresAt={issued.expires_at}
              onDismiss={() => setIssued(null)}
            />
          </div>
        )}
      </Card>

      <PersonalIntroduction userId={person.id} name={person.full_name || person.email} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-2xl text-char-900">{t("Certifications and training")}</h2>
          </div>
          <EmptyState
            icon={<BookOpen className="size-7" />}
            title={t("Category certifications")}
            action={
              <LinkButton to={`/admin/employees/${person.id}/certifications`} variant="primary">
                {t("Open certifications")}
              </LinkButton>
            }
          >
            {t("Status in every category, each exam with their answers, overrides and their complete training history.")}
          </EmptyState>
        </Card>

        <Card>
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-2xl text-char-900">{t("Account history")}</h2>
          </div>
          {!activity.data && activity.loading ? (
            <Spinner />
          ) : activity.data?.length ? (
            <ul className="divide-y divide-line">
              {activity.data.map((e) => (
                <li key={e.id} className="px-5 py-3.5">
                  <p className="text-[15px] text-char-900">{describeActivity(e)}</p>
                  <p className="mt-0.5 text-xs text-muted">{formatDateTime(e.created_at)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={<Clock className="size-7" />} title={t("No account events")} />
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirming}
        title={active ? t("Deactivate this account?") : t("Reactivate this account?")}
        body={
          active ? (
            <p>
              <T
                text="{name} will lose access right away and won't be able to sign in. Their training history is kept, and you can reactivate them any time."
                vars={{ name: <b className="text-char-900">{person.full_name || person.email}</b> }}
              />
            </p>
          ) : (
            <p>
              <T
                text="{name} will be able to sign in again with their existing password and pick up where they left off."
                vars={{ name: <b className="text-char-900">{person.full_name || person.email}</b> }}
              />
            </p>
          )
        }
        confirmLabel={active ? t("Deactivate") : t("Reactivate")}
        danger={active}
        busy={toggleBusy}
        error={toggleError}
        onConfirm={toggle}
        onCancel={() => setConfirming(false)}
      />

      {renaming && (
        <RenameDialog
          person={person}
          onClose={() => setRenaming(false)}
          onSaved={() => {
            setRenaming(false);
            void directory.reload();
          }}
        />
      )}
    </div>
  );
}
