import { ArrowRight, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { useProfile } from "../../auth/AuthProvider";
import { Authorization, CategoryIcon, ProgressBar, StatusBadge } from "../../components/certs/CertBits";
import { Alert, Badge, Spinner, cx } from "../../components/ui";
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
    <div className="flex h-full flex-col gap-3.5 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <CategoryIcon id={category.id} className={cx(comingSoon && "text-char-600")} />
        {comingSoon ? (
          <Badge tone="gray">Coming soon</Badge>
        ) : cert.preview_access && cert.status === "locked" ? (
          <Badge tone="dark">Preview</Badge>
        ) : (
          <StatusBadge status={cert.status} />
        )}
      </div>
      <h3 className={cx("font-display text-[23px] leading-tight", comingSoon ? "text-char-600" : "text-char-900")}>
        {category.name}
      </h3>
      <Authorization authorized={cert.authorized} />
      {!comingSoon && counts.lessons_total > 0 && (
        <ProgressBar value={counts.lessons_done} total={counts.lessons_total} label="Lessons" />
      )}
      <p className="text-sm leading-relaxed text-muted">{comingSoon ? category.description : reason}</p>
      {!comingSoon && (
        <span className="caps-link mt-auto pt-1">
          {cert.status === "locked" ? "Start training" : "Continue"} <ArrowRight className="size-3.5" aria-hidden />
        </span>
      )}
    </div>
  );

  return (
    <li>
      {comingSoon ? (
        <div className="h-full rounded-[3px] border border-line bg-char-50/60">{content}</div>
      ) : (
        <Link
          to={`/certifications/${category.id}`}
          className="block h-full rounded-[3px] border border-line bg-white transition-colors hover:border-teal-700"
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
    <div className="fade-in space-y-9">
      <section className="rounded-[3px] bg-sand-100 px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow text-gold-700">{greeting()}</p>
            <h1 className="title-rule mt-2 font-display text-[36px] leading-tight text-char-900 sm:text-[44px]">
              Welcome, {firstName(profile.full_name, "team member")}
            </h1>
            <p className="mt-5 leading-relaxed text-char-700">
              Each furniture category, and the Furniture Care Protection plan, has its own certification. You're
              authorized to sell on your own once you've finished its lessons and passed its exams. Your progress saves
              automatically.
            </p>
          </div>
          {data && (
            <dl className="flex shrink-0 gap-8 border-t border-sand-300 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div>
                <dt className="eyebrow text-sand-700">Authorized</dt>
                <dd className="mt-1 font-display text-[40px] leading-none text-teal-700">
                  {certified}
                  <span className="text-2xl text-sand-600"> / {data.length}</span>
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-sand-700">Member since</dt>
                <dd className="mt-2.5 text-[15px] font-semibold text-char-900">{formatDate(profile.created_at)}</dd>
              </div>
            </dl>
          )}
        </div>
      </section>

      <section aria-labelledby="my-certs">
        <h2 id="my-certs" className="title-rule mb-6 font-display text-[28px] text-char-900">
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

      <section aria-labelledby="product-knowledge">
        <h2 id="product-knowledge" className="title-rule mb-6 font-display text-[28px] text-char-900">
          Product knowledge
        </h2>
        <Link
          to="/library"
          className="group flex flex-col gap-4 rounded-[3px] border border-line bg-white p-5 transition-colors hover:border-teal-700 sm:flex-row sm:items-center sm:p-6"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-700">
            <BookOpen className="size-6" strokeWidth={1.75} aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block font-display text-[23px] leading-snug text-char-900 group-hover:text-teal-800">
              Product Library
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-char-700">
              The furniture on our website, by category: photos, item numbers, specifications, materials and what to show each guest.
            </span>
          </span>
          <span className="caps-link">
            Open the library <ArrowRight className="size-3.5" aria-hidden />
          </span>
        </Link>
      </section>
    </div>
  );
}
