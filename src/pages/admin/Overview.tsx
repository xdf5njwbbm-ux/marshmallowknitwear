import { ArrowRight, BookOpen, Clock, Mail, TriangleAlert, UserPlus, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useProfile } from "../../auth/AuthProvider";
import { Alert, Card, EmptyState, LinkButton, PageHeader, Spinner } from "../../components/ui";
import { describeActivity, fetchActivity, fetchStats } from "../../lib/admin";
import { firstName, fromNow, greeting } from "../../lib/format";
import { useLoad } from "../../lib/useLoad";

function Stat({
  label,
  value,
  detail,
  icon,
  to,
  warn,
}: {
  label: string;
  value: number | string;
  detail?: string;
  icon: ReactNode;
  to?: string;
  warn?: boolean;
}) {
  const body = (
    <div className="flex h-full flex-col justify-between gap-4 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-muted">{label}</p>
        <span className={warn ? "text-amber-600" : "text-char-600"}>{icon}</span>
      </div>
      <div>
        <p className="font-display text-[42px] leading-none text-char-900">{value}</p>
        {detail && <p className="mt-1.5 text-xs text-muted">{detail}</p>}
      </div>
    </div>
  );
  return (
    <Card className={warn ? "border-amber-200" : undefined}>
      {to ? (
        <Link to={to} className="block h-full rounded-sm hover:bg-char-50/60">
          {body}
        </Link>
      ) : (
        body
      )}
    </Card>
  );
}

export default function Overview() {
  const profile = useProfile();
  const stats = useLoad(fetchStats);
  const activity = useLoad(() => fetchActivity());
  const s = stats.data;

  return (
    <div className="fade-in">
      <PageHeader
        title={`${greeting()}, ${firstName(profile.full_name, "")}`.replace(/, $/, "")}
        subtitle="Here's where your team stands."
        actions={
          <LinkButton to="/admin/invitations?new=1" variant="primary" icon={<UserPlus className="size-4.5" />}>
            Invite employee
          </LinkButton>
        }
      />

      {stats.error && <Alert tone="error" className="mb-6">{stats.error}</Alert>}
      {!s && stats.loading ? (
        <Spinner />
      ) : s ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Stat
            label="Employees"
            value={s.active_employees}
            detail={s.deactivated_employees ? `${s.deactivated_employees} deactivated` : "All active"}
            icon={<Users className="size-5" />}
            to="/admin/employees"
          />
          <Stat
            label="Pending invitations"
            value={s.pending_invitations}
            detail="Waiting for the person to sign up"
            icon={<Mail className="size-5" />}
            to="/admin/invitations?status=pending"
          />
          <Stat
            label="Expired invitations"
            value={s.expired_invitations}
            detail={s.expired_invitations ? "Resend these" : "None waiting"}
            icon={<TriangleAlert className="size-5" />}
            to="/admin/invitations?status=expired"
            warn={s.expired_invitations > 0}
          />
          <Stat
            label="Signed in this week"
            value={s.signed_in_last_7_days}
            detail={s.never_signed_in ? `${s.never_signed_in} never signed in` : `of ${s.active_employees} active`}
            icon={<Clock className="size-5" />}
          />
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-2xl text-char-900">Recent activity</h2>
            <Link to="/admin/activity" className="flex items-center gap-1 text-sm font-semibold text-char-700 hover:underline">
              See all <ArrowRight className="size-4" />
            </Link>
          </div>
          {activity.error && <Alert tone="error" className="m-4">{activity.error}</Alert>}
          {!activity.data && activity.loading ? (
            <Spinner />
          ) : activity.data?.length ? (
            <ul className="divide-y divide-line">
              {activity.data.slice(0, 8).map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-4 px-5 py-3.5">
                  <p className="text-[15px] text-char-900">{describeActivity(e)}</p>
                  <time className="shrink-0 text-xs text-muted" dateTime={e.created_at}>
                    {fromNow(e.created_at)}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={<Clock className="size-7" />} title="Nothing yet">
              Invitations, sign-ups and account changes will be listed here.
            </EmptyState>
          )}
        </Card>

        <Card>
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-2xl text-char-900">Training results</h2>
          </div>
          <EmptyState icon={<BookOpen className="size-7" />} title="No training data yet">
            Completion rates, average scores, certifications and the most-missed questions will appear here once
            training modules are published and employees start them.
          </EmptyState>
        </Card>
      </div>
    </div>
  );
}
