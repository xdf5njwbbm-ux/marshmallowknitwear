import type { ReactNode } from "react";
import { Wordmark } from "./Brand";

/** Split screen for sign-in, invitations and password resets. Stacks on phones. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="navy-grain relative flex flex-col justify-between px-6 pt-8 pb-10 text-white lg:min-h-dvh lg:px-14 lg:py-14">
        <Wordmark size="md" />
        <div className="mt-10 hidden max-w-md lg:block">
          <p className="font-display text-[44px] leading-[1.08]">
            Know the floor.
            <br />
            Know the product.
            <br />
            <span className="text-gold-400">Close with confidence.</span>
          </p>
          <p className="mt-6 text-base leading-relaxed text-white/70">
            Training, quizzes and certification for the Furniture Source FL sales team.
          </p>
        </div>
        <p className="mt-6 hidden text-sm text-white/45 lg:block">For Furniture Source FL employees only.</p>
      </aside>

      <main className="relative -mt-5 rounded-t-3xl bg-canvas px-5 pt-8 pb-12 sm:px-8 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:px-14">
        <div className="fade-in mx-auto w-full max-w-md">
          <h1 className="font-display text-[30px] leading-tight text-navy-900">{title}</h1>
          {subtitle && <div className="mt-2 text-[15px] leading-relaxed text-muted">{subtitle}</div>}
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}
