import { Award, BookOpen, Lock } from "lucide-react";
import { useProfile } from "../../auth/AuthProvider";
import { Badge, Card, EmptyState } from "../../components/ui";
import { firstName, formatDate, greeting } from "../../lib/format";

const LEVELS = [
  { level: 1, name: "Furniture Sales Trainee" },
  { level: 2, name: "Furniture Product Specialist" },
  { level: 3, name: "Certified Furniture Sales Professional" },
];

export default function EmployeeHome() {
  const profile = useProfile();

  return (
    <div className="fade-in space-y-6">
      <section className="navy-grain overflow-hidden rounded-3xl px-6 py-7 text-white sm:px-8 sm:py-9">
        <p className="text-sm font-semibold tracking-wider text-gold-400 uppercase">{greeting()}</p>
        <h1 className="mt-1 font-display text-[32px] leading-tight sm:text-4xl">
          Welcome, {firstName(profile.full_name, "team member")}
        </h1>
        <p className="mt-3 max-w-xl leading-relaxed text-white/75">
          This is your Furniture Source FL Sales Academy. Your lessons, quizzes and certifications live here, and
          your progress saves automatically.
        </p>
        <p className="mt-5 text-sm text-white/50">Member since {formatDate(profile.created_at)}</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-xl text-navy-900">Your training plan</h2>
          </div>
          <EmptyState icon={<BookOpen className="size-7" />} title="No modules assigned yet">
            Your manager is preparing your training modules. They'll show up here as soon as they're published, and
            you'll always pick up where you left off.
          </EmptyState>
        </Card>

        <Card>
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-xl text-navy-900">Certification path</h2>
          </div>
          <ol className="divide-y divide-line">
            {LEVELS.map((l) => (
              <li key={l.level} className="flex items-center gap-4 px-5 py-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700">
                  {l.level === 1 ? <Award className="size-5" aria-hidden /> : <Lock className="size-5" aria-hidden />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold tracking-wider text-muted uppercase">Level {l.level}</p>
                  <p className="font-semibold text-navy-900">{l.name}</p>
                </div>
                <Badge tone="gray">Not started</Badge>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
