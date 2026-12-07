import { ChevronRight, Search, UserPlus, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Avatar, Badge, Card, Chips, EmptyState, LinkButton, PageHeader, Spinner } from "../../components/ui";
import { fetchDirectory } from "../../lib/admin";
import { fromNow } from "../../lib/format";
import { useLoad } from "../../lib/useLoad";
import { useT } from "../../i18n";

type Filter = "all" | "active" | "deactivated";

export default function Employees() {
  const t = useT();
  const { data, error, loading } = useLoad(fetchDirectory);
  const [filter, setFilter] = useState<Filter>("active");
  const [query, setQuery] = useState("");

  const employees = useMemo(() => (data ?? []).filter((p) => p.role === "employee"), [data]);
  const counts = useMemo(
    () => ({
      all: employees.length,
      active: employees.filter((p) => p.status === "active").length,
      deactivated: employees.filter((p) => p.status === "deactivated").length,
    }),
    [employees],
  );
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter(
      (p) =>
        (filter === "all" || p.status === filter) &&
        (!q || p.email.includes(q) || p.full_name.toLowerCase().includes(q)),
    );
  }, [employees, filter, query]);

  return (
    <div className="fade-in">
      <PageHeader
        title={t("Employees")}
        subtitle={t("Everyone with a Sales Academy account.")}
        actions={
          <LinkButton to="/admin/invitations?new=1" variant="primary" icon={<UserPlus className="size-4.5" />}>
            {t("Invite employee")}
          </LinkButton>
        }
      />

      <div className="space-y-3">
        <Chips<Filter>
          label={t("Filter employees")}
          value={filter}
          onChange={setFilter}
          options={[
            { value: "active", label: t("Active"), count: counts.active },
            { value: "deactivated", label: t("Deactivated"), count: counts.deactivated },
            { value: "all", label: t("All"), count: counts.all },
          ]}
        />
        <label className="relative block">
          <span className="sr-only">{t("Search employees")}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search by name or email")}
            className="h-11 w-full rounded-sm border border-line bg-white pr-3 pl-10 text-[16px] focus:border-teal-700 focus:ring-1 focus:ring-teal-700 focus:outline-none"
          />
        </label>
      </div>

      {error && <Alert tone="error" className="mt-4">{error}</Alert>}

      <Card className="mt-4">
        {!data && loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<Users className="size-7" />}
            title={employees.length === 0 ? t("No employees yet") : t("Nothing matches")}
            action={
              employees.length === 0 ? (
                <LinkButton to="/admin/invitations?new=1" variant="primary" icon={<UserPlus className="size-4.5" />}>
                  {t("Invite your first employee")}
                </LinkButton>
              ) : undefined
            }
          >
            {employees.length === 0
              ? t("People show up here once they accept their invitation.")
              : t("Try a different filter or search.")}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/admin/employees/${p.id}`}
                  className="flex items-center gap-3 px-4 py-3.5 hover:bg-char-50/60 sm:px-5"
                >
                  <Avatar name={p.full_name} email={p.email} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-char-900">{p.full_name || p.email}</p>
                      {p.status === "deactivated" && <Badge tone="gray">{t("deactivated")}</Badge>}
                    </div>
                    <p className="truncate text-sm text-muted">{p.email}</p>
                  </div>
                  <div className="hidden text-right text-sm sm:block">
                    <p className="text-muted">{t("Last sign-in")}</p>
                    <p className="font-semibold text-char-800">{fromNow(p.last_sign_in_at)}</p>
                  </div>
                  <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
