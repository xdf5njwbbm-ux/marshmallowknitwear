import { ArrowRight, BookOpen, CheckCircle2, PlayCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import logoUrl from "../../assets/furniture-source-logo.png";
import { useProfile } from "../../auth/AuthProvider";
import { Authorization, CategoryIcon, ProgressBar, StatusBadge } from "../../components/certs/CertBits";
import { Alert, Badge, Spinner, cx } from "../../components/ui";
import { fetchMyCertifications, type CertSummary } from "../../lib/certs";
import { fetchOnboarding, type OnboardingStatus } from "../../lib/onboarding";
import { firstName, formatDate, greeting } from "../../lib/format";
import { useLoad } from "../../lib/useLoad";
import { useT } from "../../i18n";

/**
 * The Introduction: the first step in My Sales Certifications. It opens the welcome page and required video, then the
 * personal introduction. Training unlocks when it's finished; afterwards it stays here to rewatch.
 */
function IntroductionCard({ status }: { status: OnboardingStatus }) {
  const t = useT();
  const done = status.step === "complete";
  const onQuestions = status.step === "introduction";
  const progress = status.video_progress;
  const length = status.video.duration ?? progress?.duration ?? null;
  const watched = progress && length ? Math.min(100, Math.floor((progress.furthest / length) * 100)) : 0;
  const state = done
    ? t("Completed")
    : onQuestions
      ? t("Step 2 of 2: about you")
      : watched > 0
        ? t("Video {n}% watched", { n: watched })
        : t("Start here");
  const to = onQuestions ? "/introduction/about-you" : "/introduction";

  return (
    <Link
      to={to}
      viewTransition
      aria-label={t("Introduction. {state}.", { state })}
      className={cx(
        "group relative block overflow-hidden rounded-[3px] border transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5",
        done
          ? "border-line bg-white hover:border-teal-700"
          : "border-teal-800 bg-teal-800 text-white shadow-[0_18px_40px_-22px_rgb(0_61_71/0.8)] hover:shadow-[0_24px_50px_-22px_rgb(0_61_71/0.9)]",
      )}
    >
      {!done && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(34rem_16rem_at_85%_0%,rgb(227_168_28/0.28),transparent_70%)]"
        />
      )}
      <span aria-hidden className={cx("absolute inset-x-0 top-0 h-1", done ? "bg-teal-700" : "bg-gold-500")} />
      <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:gap-7 sm:p-8">
        <span
          className={cx(
            "grid size-20 shrink-0 place-items-center rounded-full sm:size-24",
            done ? "bg-teal-50" : "bg-white shadow-md ring-4 ring-white/20",
          )}
        >
          <img src={logoUrl} alt="" className="h-10 w-auto sm:h-12" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2.5">
            <span className={cx("eyebrow font-bold", done ? "text-teal-700" : "text-gold-300")}>
              {done ? t("Step 1 · Done") : t("Step 1 · Required")}
            </span>
            <Badge tone={done ? "green" : "gold"}>{state}</Badge>
          </span>
          <span
            className={cx(
              "mt-2 block font-display text-[34px] leading-none sm:text-[40px]",
              done ? "text-char-900 group-hover:text-teal-800" : "text-white",
            )}
          >
            {t("Introduction")}
          </span>
          <span className={cx("mt-3 block max-w-xl text-[15px] leading-relaxed", done ? "text-char-700" : "text-teal-50")}>
            {done
              ? t("Welcome to the team! Watch the welcome video again or read what you shared about yourself.")
              : t("Welcome to the team. Watch the welcome video from our owner, then tell us about yourself. Your certifications unlock when you finish.")}
          </span>
          {!done && progress?.required && watched > 0 && !onQuestions && (
            <span className="mt-4 block h-1.5 max-w-sm overflow-hidden rounded-full bg-white/20" aria-hidden>
              <span className="block h-full bg-gold-400" style={{ width: `${watched}%` }} />
            </span>
          )}
        </span>
        <span
          className={cx(
            "inline-flex shrink-0 items-center gap-2 self-start rounded-[3px] px-5 py-3 text-sm font-bold tracking-[0.14em] uppercase transition-colors sm:self-center",
            done ? "border border-char-900/20 text-char-900 group-hover:border-teal-700 group-hover:text-teal-800" : "bg-white text-teal-800 group-hover:bg-gold-50",
          )}
        >
          {done ? (
            <>
              <CheckCircle2 className="size-4" aria-hidden /> {t("Revisit")}
            </>
          ) : (
            <>
              <PlayCircle className="size-4" aria-hidden /> {watched > 0 || onQuestions ? t("Continue") : t("Begin")}
            </>
          )}
        </span>
      </div>
    </Link>
  );
}

function CategoryCard({ cert, introFirst }: { cert: CertSummary; introFirst: boolean }) {
  const t = useT();
  const { category, counts } = cert;
  const comingSoon = !category.published;
  const reason = cert.authorized
    ? t("Certified {date}", { date: formatDate(cert.certified_at) })
    : cert.blockers[0] ?? t("Open to see what's left.");

  const content = (
    <div className="flex h-full flex-col gap-3.5 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <CategoryIcon id={category.id} className={cx(comingSoon && "text-char-600")} />
        {comingSoon ? (
          <Badge tone="gray">{t("Coming soon")}</Badge>
        ) : introFirst ? (
          <Badge tone="gray">{t("Locked")}</Badge>
        ) : cert.preview_access && cert.status === "locked" ? (
          <Badge tone="dark">{t("Preview")}</Badge>
        ) : (
          <StatusBadge status={cert.status} />
        )}
      </div>
      <h3 className={cx("font-display text-[23px] leading-tight", comingSoon ? "text-char-600" : "text-char-900")}>
        {category.name}
      </h3>
      <Authorization authorized={cert.authorized} />
      {!comingSoon && counts.lessons_total > 0 && (
        <ProgressBar value={counts.lessons_done} total={counts.lessons_total} label={t("Lessons")} />
      )}
      <p className="text-sm leading-relaxed text-muted">
        {comingSoon ? category.description : introFirst ? t("Unlocks when you finish the Introduction.") : reason}
      </p>
      {!comingSoon && !introFirst && (
        <span className="caps-link mt-auto pt-1">
          {cert.status === "locked" ? t("Start training") : t("Continue")} <ArrowRight className="size-3.5" aria-hidden />
        </span>
      )}
    </div>
  );

  return (
    <li>
      {comingSoon || introFirst ? (
        <div className={cx("h-full rounded-[3px] border border-line", comingSoon ? "bg-char-50/60" : "bg-white/70")}>
          {content}
        </div>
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
  const t = useT();
  const profile = useProfile();
  const sentHere = Boolean((useLocation().state as { introFirst?: boolean } | null)?.introFirst);
  const { data, error, loading } = useLoad(fetchMyCertifications);
  const intro = useLoad(fetchOnboarding);
  const introFirst = Boolean(intro.data?.required);
  const certified = (data ?? []).filter((c) => c.authorized).length;

  return (
    <div className="fade-in space-y-9">
      <section className="rounded-[3px] bg-sand-100 px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow text-gold-700">{greeting()}</p>
            <h1 className="title-rule mt-2 font-display text-[36px] leading-tight text-char-900 sm:text-[44px]">
              {t("Welcome, {name}", { name: firstName(profile.full_name, t("team member")) })}
            </h1>
            <p className="mt-5 leading-relaxed text-char-700">
              {t("Each furniture category, and the Furniture Care Protection plan, has its own certification. You're authorized to sell on your own once you've finished its lessons and passed its exams. Your progress saves automatically.")}
            </p>
          </div>
          {data && (
            <dl className="flex shrink-0 gap-8 border-t border-sand-300 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div>
                <dt className="eyebrow text-sand-700">{t("Authorized")}</dt>
                <dd className="mt-1 font-display text-[40px] leading-none text-teal-700">
                  {certified}
                  <span className="text-2xl text-sand-600"> / {data.length}</span>
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-sand-700">{t("Member since")}</dt>
                <dd className="mt-2.5 text-[15px] font-semibold text-char-900">{formatDate(profile.created_at)}</dd>
              </div>
            </dl>
          )}
        </div>
      </section>

      <section aria-labelledby="my-certs">
        <h2 id="my-certs" className="title-rule mb-6 font-display text-[28px] text-char-900">
          {t("My Sales Certifications")}
        </h2>
        {sentHere && introFirst && (
          <Alert tone="info" className="mb-5">
            {t("Start with the Introduction. Your training opens as soon as you finish it.")}
          </Alert>
        )}
        {intro.data && intro.data.step !== "not_needed" && (
          <div className="mb-5">
            <IntroductionCard status={intro.data} />
          </div>
        )}
        {intro.error && !intro.data && <Alert tone="error" className="mb-5">{intro.error}</Alert>}
        {loading && !data ? (
          <Spinner label={t("Loading your certifications")} />
        ) : error ? (
          <Alert tone="error">{error}</Alert>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(data ?? []).map((cert) => (
              <CategoryCard key={cert.category.id} cert={cert} introFirst={introFirst} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="product-knowledge">
        <h2 id="product-knowledge" className="title-rule mb-6 font-display text-[28px] text-char-900">
          {t("Product knowledge")}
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
              {t("Product Library")}
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-char-700">
              {t("The furniture on our website, by category: photos, item numbers, specifications, materials and what to show each guest.")}
            </span>
          </span>
          <span className="caps-link">
            {t("Open the library")} <ArrowRight className="size-3.5" aria-hidden />
          </span>
        </Link>
      </section>
    </div>
  );
}
