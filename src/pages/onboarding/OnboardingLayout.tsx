import { LogOut } from "lucide-react";
import { Navigate, Outlet, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { BrandBand, Wordmark } from "../../components/Brand";
import { Alert, Button, FullScreenSpinner, cx } from "../../components/ui";
import { fetchOnboarding, type OnboardingStatus } from "../../lib/onboarding";
import { useLoad } from "../../lib/useLoad";

export type OnboardingContext = {
  status: OnboardingStatus;
  setStatus: (s: OnboardingStatus) => void;
};

export const useOnboarding = () => useOutletContext<OnboardingContext>();

const STEPS = [
  { path: "/welcome", label: "Welcome" },
  { path: "/welcome/about-you", label: "About you" },
];

/** Full-screen frame for the two first-sign-in pages: logo, progress and a way to sign out. */
export default function OnboardingLayout() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { data, error, reload, setData } = useLoad(fetchOnboarding);
  const current = Math.max(0, STEPS.findIndex((s) => s.path === pathname));

  if (error && !data) {
    return (
      <div className="mx-auto max-w-md px-5 py-16">
        <Alert tone="error">{error}</Alert>
        <Button className="mt-6 w-full" onClick={() => void reload()}>
          Try again
        </Button>
      </div>
    );
  }
  if (!data) return <FullScreenSpinner />;
  if (!data.required) return <Navigate to="/home" replace />;

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <BrandBand thin />
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Wordmark size="sm" layout="inline" />
          <div className="flex items-center gap-4">
            <ol className="hidden items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase sm:flex" aria-label="Onboarding steps">
              {STEPS.map((s, i) => (
                <li key={s.path} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden className="h-px w-6 bg-line" />}
                  <span
                    className={cx(
                      "grid size-6 place-items-center rounded-full text-[11px]",
                      i <= current ? "bg-teal-700 text-white" : "border border-line text-muted",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className={i === current ? "text-teal-800" : "text-muted"} aria-current={i === current ? "step" : undefined}>
                    {s.label}
                  </span>
                </li>
              ))}
            </ol>
            <button
              onClick={async () => {
                await signOut();
                navigate("/sign-in", { replace: true });
              }}
              className="inline-flex items-center gap-1.5 rounded-[3px] px-2 py-2 text-sm font-semibold text-muted hover:bg-char-50 hover:text-char-900"
            >
              <LogOut className="size-4" aria-hidden />
              <span className="hidden sm:inline">Sign out</span>
              <span className="sr-only sm:hidden">Sign out</span>
            </button>
          </div>
        </div>
        {/* Phone progress: two thin segments. */}
        <div className="flex gap-1 px-4 pb-2 sm:hidden" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s.path} className={cx("h-1 flex-1 rounded-full", i <= current ? "bg-teal-700" : "bg-char-100")} />
          ))}
        </div>
      </header>

      <main className="px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
        <Outlet context={{ status: data, setStatus: setData } satisfies OnboardingContext} />
      </main>
    </div>
  );
}
