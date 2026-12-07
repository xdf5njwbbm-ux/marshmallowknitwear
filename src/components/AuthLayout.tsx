import type { ReactNode } from "react";
import { BrandBand, Wordmark } from "./Brand";
import { enter } from "./entrance";
import { useT } from "../i18n";
import { LanguageSwitch } from "./LanguageSwitch";

/** Where the desktop panel's sections fall in the entrance sequence (the corner is 1st, the title 2nd). */
export type AuthEntrance = { tagline: number; footer: number };

/**
 * Split screen for sign-in, invitations and password resets. Stacks on phones. `corner` sits in the page's top right
 * corner (above the logo on phones). With `entrance`, the page plays the sign-in entrance: the logo slides down, then
 * sections slide in from alternating sides (see entrance.ts).
 */
export function AuthLayout({
  title,
  subtitle,
  corner,
  entrance,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  corner?: ReactNode;
  entrance?: AuthEntrance;
  children: ReactNode;
}) {
  const t = useT();
  const animate = Boolean(entrance);
  const logo = animate ? "enter-down" : undefined;
  const section = animate ? "enter-x" : undefined;

  return (
    <div
      className={`min-h-dvh bg-white lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:bg-canvas ${animate ? "overflow-x-clip" : ""}`}
    >
      {/* Phone: a white masthead with the logo centred. */}
      <header className="relative border-b border-line bg-white lg:hidden">
        <BrandBand />
        <div
          className={`flex items-center justify-between gap-3 px-4 pt-3 ${section ?? ""}`}
          style={animate ? enter(1, null) : undefined}
        >
          <LanguageSwitch compact />
          {corner}
        </div>
        <div className="flex justify-center px-6 pt-2 pb-5">
          <div className={logo}>
            <Wordmark size="md" align="center" />
          </div>
        </div>
      </header>

      {/* Desktop: white panel with the logo. */}
      <aside className="relative hidden flex-col justify-between border-r border-line bg-white px-14 pt-16 pb-12 lg:flex lg:min-h-dvh">
        <BrandBand className="absolute inset-x-0 top-0" />
        <div className={logo}>
          <Wordmark size="lg" />
        </div>
        <div className={`max-w-md ${section ?? ""}`} style={entrance ? enter(null, entrance.tagline) : undefined}>
          <p className="eyebrow font-bold text-gold-700">{t("Employee training")}</p>
          <p className="mt-5 font-display text-[50px] leading-[1.04] text-char-900">
            {t("Know the floor.")}
            <br />
            {t("Know the product.")}
            <br />
            <em className="text-teal-700">{t("Close with confidence.")}</em>
          </p>
          <p className="mt-7 max-w-sm text-base leading-relaxed font-medium text-muted">
            {t("Lessons, quizzes and product certifications for the Furniture Source sales team.")}
          </p>
        </div>
        <p
          className={`text-xs font-semibold tracking-wide text-muted ${section ?? ""}`}
          style={entrance ? enter(null, entrance.footer) : undefined}
        >
          {t("Jacksonville & Daytona Beach showrooms · For Furniture Source employees only")}
        </p>
      </aside>

      <main className="relative px-5 pt-9 pb-12 sm:px-8 lg:flex lg:items-center lg:justify-center lg:px-14">
        <div
          className={`absolute top-6 right-8 hidden items-center gap-3 lg:flex ${section ?? ""}`}
          style={animate ? enter(null, 1) : undefined}
        >
          <LanguageSwitch />
          {corner}
        </div>
        <div className={`mx-auto w-full max-w-md ${animate ? "" : "fade-in"}`}>
          <div className={section} style={animate ? enter(2) : undefined}>
            <h1 className="title-rule font-display text-[34px] leading-tight text-char-900">{title}</h1>
            {subtitle && <div className="mt-4 text-[15px] leading-relaxed font-semibold text-muted">{subtitle}</div>}
          </div>
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}
