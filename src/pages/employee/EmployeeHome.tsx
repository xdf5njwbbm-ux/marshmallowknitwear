import { ChevronRight, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { useProfile } from "../../auth/AuthProvider";
import { Authorization, ProgressBar, StatusBadge } from "../../components/certs/CertBits";
import { Alert, Card, Spinner, cx } from "../../components/ui";
import { fetchMyCertifications, type CertSummary } from "../../lib/certs";
import { firstName, formatDate, greeting } from "../../lib/format";
import { useLoad } from "../../lib/useLoad";

function CategoryCard({ cert }: { cert: CertSummary }) {
  const { category, counts } = cert;
  const comingSoon = !category.published;
  const reason = cert.authorized
    ? `Certified ${formatDate(cert.certified_at)}`
    : cert.blockers[0] ?? "Open to see what's left.";

  const content = (
    <div className={cx("flex h-full flex-col gap-3 p-5", comingSoon && "opacity-70")}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg leading-snug text-navy-900">{category.name}</h3>
        {comingSoon ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-slate-700">
            <Clock className="size-3.5" aria-hidden /> Coming soon
          </span>
        ) : (
          <StatusBadge status={cert.status} />
        )}
      </div>
      <Authorization authorized={cert.authorized} />
      {!comingSoon && counts.lessons_total > 0 && (
        <ProgressBar value={counts.lessons_done} total={counts.lessons_total} label="Lessons" />
      )}
      <p className="text-sm leading-relaxed text-muted">{comingSoon ? category.description : reason}</p>
      {!comingSoon && (
        <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-semibold text-navy-700">
          {cert.status === "locked" ? "Start training" : "Open"} <ChevronRight className="size-4" aria-hidden />
        </span>
      )}
    </div>
  );

  return (
    <li>
      {comingSoon ? (
        <Card className="h-full">{content}</Card>
      ) : (
        <Link
          to={`/certifications/${category.id}`}
          className="block h-full rounded-2xl border border-line bg-white shadow-card transition-colors hover:border-navy-600/40"
        >
          {content}
        </Link>
      )}
    </li>
  );
}

export default function EmployeeHome() {
  const profile = useProfile();
  const { data, error, loading } = useLoad(fetchMyCertifications);
  const certified = (data ?? []).filter((c) => c.authorized).length;

  return (
    <div className="fade-in space-y-6">
      <section className="navy-grain overflow-hidden rounded-3xl px-6 py-7 text-white sm:px-8 sm:py-9">
        <p className="text-sm font-semibold tracking-wider text-gold-400 uppercase">{greeting()}</p>
        <h1 className="mt-1 font-display text-[32px] leading-tight sm:text-4xl">
          Welcome, {firstName(profile.full_name, "team member")}
        </h1>
        <p className="mt-3 max-w-xl leading-relaxed text-white/75">
          Each furniture category has its own certification. You're authorized to sell a category on your own once
          you've finished its lessons and passed its exams. Your progress saves automatically.
        </p>
        {data && (
          <p className="mt-5 text-sm text-white/60">
            Authorized in {certified} of {data.length} categories · Member since {formatDate(profile.created_at)}
          </p>
        )}
      </section>

      <section aria-labelledby="my-certs">
        <h2 id="my-certs" className="mb-3 font-display text-2xl text-navy-900">
          My Sales Certifications
        </h2>
        {loading && !data ? (
          <Spinner label="Loading your certifications" />
        ) : error ? (
          <Alert tone="error">{error}</Alert>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(data ?? []).map((cert) => (
              <CategoryCard key={cert.category.id} cert={cert} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
