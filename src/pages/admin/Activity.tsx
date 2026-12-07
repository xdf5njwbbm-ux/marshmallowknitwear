import { History } from "lucide-react";
import { useState } from "react";
import { Alert, Button, Card, Chips, EmptyState, PageHeader, Spinner } from "../../components/ui";
import { ACTIVITY_PAGE, describeActivity, fetchActivity } from "../../lib/admin";
import { formatDateTime } from "../../lib/format";
import { friendly } from "../../lib/supabase";
import type { ActivityEntry } from "../../lib/types";
import { useLoad } from "../../lib/useLoad";
import { useT } from "../../i18n";

type Filter = "all" | "invitation" | "employee" | "onboarding" | "cert" | "password" | "admin";

export default function Activity() {
  const t = useT();
  const [filter, setFilter] = useState<Filter>("all");
  const prefix = filter === "all" ? undefined : filter;
  const { data, error, loading, setData } = useLoad(() => fetchActivity({ prefix }), filter);
  const [more, setMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);

  const rows: ActivityEntry[] = data ?? [];
  const canLoadMore = more && rows.length > 0 && rows.length % ACTIVITY_PAGE === 0;

  const loadMore = async () => {
    setLoadingMore(true);
    setMoreError(null);
    try {
      const next = await fetchActivity({ prefix, before: rows[rows.length - 1].id });
      setData([...rows, ...next]);
      if (next.length < ACTIVITY_PAGE) setMore(false);
    } catch (e) {
      setMoreError(friendly(e));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="fade-in">
      <PageHeader title={t("Activity")} subtitle={t("A permanent record of account, invitation and certification events. Entries can't be edited or deleted.")} />
      <Chips<Filter>
        label={t("Filter activity")}
        value={filter}
        onChange={(v) => {
          setFilter(v);
          setMore(true);
        }}
        options={[
          { value: "all", label: t("Everything") },
          { value: "invitation", label: t("Invitations") },
          { value: "employee", label: t("Accounts") },
          { value: "onboarding", label: t("Onboarding") },
          { value: "cert", label: t("Certifications") },
          { value: "password", label: t("Passwords") },
          { value: "admin", label: t("Administrator") },
        ]}
      />

      {error && <Alert tone="error" className="mt-4">{error}</Alert>}

      <Card className="mt-4">
        {!data && loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState icon={<History className="size-7" />} title={t("No activity yet")} />
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((e) => (
              <li key={e.id} className="flex flex-col gap-0.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  <p className="text-[15px] text-char-900">{describeActivity(e)}</p>
                  {e.actor_email && e.actor_email !== e.target_label && (
                    <p className="text-xs text-muted">{t("by {email}", { email: e.actor_email })}</p>
                  )}
                </div>
                <time className="shrink-0 text-xs text-muted" dateTime={e.created_at}>
                  {formatDateTime(e.created_at)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {moreError && <Alert tone="error" className="mt-4">{moreError}</Alert>}
      {canLoadMore && (
        <div className="mt-4 flex justify-center">
          <Button variant="outline" loading={loadingMore} onClick={loadMore}>
            {t("Load older entries")}
          </Button>
        </div>
      )}
    </div>
  );
}
