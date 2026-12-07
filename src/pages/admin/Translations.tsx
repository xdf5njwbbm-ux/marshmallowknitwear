// Spanish translations: everything an employee reading in Español would still see in English, so the
// administrator can have it translated. Training content comes from the database (admin_translation_gaps), the
// Product Library from the content bundled with the app.
import { Languages } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Alert, Badge, Card, EmptyState, PageHeader, Spinner } from "../../components/ui";
import { msg, useT } from "../../i18n";
import { fetchTranslationGaps, shortCategoryName, type TranslationGap } from "../../lib/certs";
import { useLoad } from "../../lib/useLoad";
import { getCategories, untranslated } from "../../library/data";

const KIND: Record<TranslationGap["kind"], string> = {
  category: msg("Category name"),
  lesson: msg("Lesson"),
  assessment: msg("Quiz or exam"),
  question: msg("Question"),
};

const CATEGORY: Record<string, string> = {
  bedroom: msg("Bedroom Furniture"),
  furniture_care: msg("Furniture Care Protection"),
  living_room: msg("Living Room Furniture"),
  dining_room: msg("Dining Room Furniture"),
  mattresses: msg("Mattresses and Bedding"),
  home_office: msg("Home Office and Occasional Furniture"),
};

const STATUS: Record<TranslationGap["status"], string> = {
  missing: msg("Not translated yet"),
  out_of_date: msg("English changed since it was translated"),
};

/** "product: abbey-park-7-drawer-dresser" → the product's name, for people rather than file names. */
function libraryLabel(item: string, names: Map<string, string>, t: (s: string, v?: Record<string, string>) => string) {
  const [what, id] = item.split(": ");
  if (what === "overview") return t("Product Library introduction");
  if (what === "product") return names.get(id) ?? id;
  if (what === "category name") return t("Category name: {name}", { name: names.get(`category:${id}`) ?? id });
  return t("Category guide: {name}", { name: names.get(`category:${id}`) ?? id });
}

export default function Translations() {
  const t = useT();
  const { data, error, loading } = useLoad(fetchTranslationGaps);
  const library = useMemo(() => {
    const names = new Map<string, string>();
    for (const c of getCategories("en")) {
      names.set(`category:${c.id}`, c.name);
      for (const p of c.products) names.set(p.id, p.name);
    }
    return untranslated().map((item) => libraryLabel(item, names, t));
  }, [t]);

  const groups = useMemo(() => {
    const out = new Map<string, TranslationGap[]>();
    for (const g of data?.gaps ?? []) out.set(g.category_id, [...(out.get(g.category_id) ?? []), g]);
    return [...out.entries()];
  }, [data]);

  if (loading && !data) return <Spinner label={t("Checking translations")} />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data) return null;

  const total = data.gaps.length + library.length;
  return (
    <div className="fade-in space-y-6">
      <PageHeader
        title={t("Spanish translations")}
        subtitle={t("Everything an employee reading in Español would still see in English.")}
      />

      {total === 0 ? (
        <Card>
          <EmptyState icon={<Languages className="size-6" aria-hidden />} title={t("Everything is translated")}>
            {t("Every lesson, quiz, question and Product Library page has a current Spanish version.")}
          </EmptyState>
        </Card>
      ) : (
        <Alert tone="warning" title={t("{n} items need Spanish", { n: String(total) })}>
          {t("Until they're translated, employees reading in Español see these in English, marked as not translated yet. When training content changes, its Spanish is held back until it's translated again, so nobody reads a Spanish version that no longer matches.")}
        </Alert>
      )}

      {groups.map(([category, gaps]) => (
        <Card key={category} className="p-5">
          <h2 className="font-display text-[21px] text-char-900">{CATEGORY[category] ? shortCategoryName(t(CATEGORY[category])) : category}</h2>
          <ul className="mt-3 divide-y divide-line">
            {gaps.map((g) => (
              <li key={`${g.kind}:${g.key}`} className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">{t(KIND[g.kind])}</p>
                  <p className="text-[15px] text-char-900">{g.label}</p>
                </div>
                <Badge tone={g.status === "missing" ? "amber" : "red"}>{t(STATUS[g.status])}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      ))}

      {library.length > 0 && (
        <Card className="p-5">
          <h2 className="font-display text-[21px] text-char-900">
            <Link to="/library" className="underline-offset-4 hover:underline">{t("Product Library")}</Link>
          </h2>
          <ul className="mt-3 divide-y divide-line">
            {library.map((label) => (
              <li key={label} className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[15px] text-char-900">{label}</p>
                <Badge tone="amber">{t("Not translated yet")}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <p className="text-sm text-muted">
        {t("Checked {n} lessons with their quizzes and questions, plus {p} Product Library pages.", {
          n: String(data.checked),
          p: String(getCategories("en").reduce((n, c) => n + c.products.length, 0) + getCategories("en").length + 1),
        })}
      </p>
    </div>
  );
}
