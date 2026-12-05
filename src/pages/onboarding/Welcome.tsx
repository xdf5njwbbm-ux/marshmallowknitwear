import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../../auth/AuthProvider";
import { WelcomeVideo } from "../../components/onboarding/WelcomeVideo";
import { Alert, Button } from "../../components/ui";
import { firstName } from "../../lib/format";
import { saveOnboarding } from "../../lib/onboarding";
import { friendly } from "../../lib/supabase";
import { useOnboarding } from "./OnboardingLayout";

/** Onboarding page 1: a personal welcome and the owner's introduction video. */
export default function Welcome() {
  const profile = useProfile();
  const { status, setStatus } = useOnboarding();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = async () => {
    setBusy(true);
    setError(null);
    try {
      setStatus(await saveOnboarding({}, true));
      navigate("/welcome/about-you");
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(friendly(e));
      setBusy(false);
    }
  };

  return (
    <div className="fade-in mx-auto max-w-4xl">
      <section className="mx-auto max-w-2xl text-center">
        <p className="eyebrow text-gold-700">Hi {firstName(profile.full_name, "there")}, you made it</p>
        <h1 className="title-rule title-rule-center mt-4 font-display text-[40px] leading-[1.05] tracking-[0.03em] text-char-900 uppercase sm:text-[60px]">
          Welcome to the team!
        </h1>
        <div className="mt-7 space-y-4 text-[17px] leading-relaxed text-char-700 sm:text-lg">
          <p>
            We're excited to have you join our team! Starting a new position is an exciting opportunity, and we're
            looking forward to helping you develop your skills, grow professionally, and become a valuable part of our
            company.
          </p>
          <p>Before you begin your training, we'd like to take a moment to introduce ourselves and welcome you personally.</p>
        </div>
      </section>

      <section aria-labelledby="owner-video" className="mt-12 sm:mt-14">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="owner-video" className="font-display text-[30px] leading-tight text-teal-800 sm:text-[36px]">
            A Personal Welcome From Our Owner
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
            Take a few minutes to watch this introduction from our owner. You'll learn more about our company, our
            expectations, our team culture, and what makes working here special.
          </p>
        </div>
        <WelcomeVideo video={status.video} className="mt-7" />
      </section>

      <div className="mt-12 flex flex-col items-center gap-4">
        {error && <Alert tone="error" className="w-full max-w-md">{error}</Alert>}
        <Button
          variant="primary"
          size="lg"
          loading={busy}
          onClick={() => void next()}
          className="h-14 w-full max-w-sm text-[15px] tracking-[0.16em] uppercase"
        >
          Continue <ArrowRight className="size-5" aria-hidden />
        </Button>
        <p className="text-sm text-muted">Next: a few questions so we can get to know you.</p>
      </div>
    </div>
  );
}
