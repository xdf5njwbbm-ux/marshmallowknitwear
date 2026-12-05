import type { ReactNode } from "react";
import { Wordmark } from "./Brand";

/** Split screen for sign-in, invitations and password resets. Stacks on phones. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-white lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:bg-canvas">
      {/* Phone: a white masthead with the wordmark centred, like the showroom site. */}
      <header className="flex justify-center border-b border-line px-6 py-6 lg:hidden">
        <Wordmark size="md" align="center" />
      </header>

      {/* Desktop: charcoal panel. */}
      <aside className="relative hidden flex-col justify-between bg-char-900 px-14 py-14 text-white lg:flex lg:min-h-dvh">
        <Wordmark tone="light" size="md" />
        <div className="max-w-md">
          <p className="eyebrow text-sand-300">Employee training</p>
          <p className="mt-5 font-display text-[50px] leading-[1.04]">
            Know the floor.
            <br />
            Know the product.
            <br />
            <em className="text-sand-300">Close with confidence.</em>
          </p>
          <p className="mt-7 max-w-sm text-base leading-relaxed text-white/65">
            Lessons, quizzes and product certifications for the Furniture Source sales team.
          </p>
        </div>
        <p className="text-xs tracking-wide text-white/40">
          Jacksonville &amp; Daytona Beach showrooms · For Furniture Source employees only
        </p>
      </aside>

      <main className="px-5 pt-9 pb-12 sm:px-8 lg:flex lg:items-center lg:justify-center lg:px-14">
        <div className="fade-in mx-auto w-full max-w-md">
          <h1 className="title-rule font-display text-[34px] leading-tight text-char-900">{title}</h1>
          {subtitle && <div className="mt-4 text-[15px] leading-relaxed text-muted">{subtitle}</div>}
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}
