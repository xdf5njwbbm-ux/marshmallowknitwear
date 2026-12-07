import { Award, BookOpen, GraduationCap, HeartHandshake, History, LayoutDashboard, LogOut, Mail, UserRound, Users, type LucideIcon } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth, useProfile } from "../auth/AuthProvider";
import { msg, useT } from "../i18n";
import { BrandBand, Wordmark } from "./Brand";
import { LanguageSwitch } from "./LanguageSwitch";
import { Avatar, cx } from "./ui";

// `phone: false` keeps an item out of the phone tab bar (the avatar in the top bar opens Account).
// `short` is the label under the icon in the phone tab bar.
type NavItem = { to: string; label: string; short?: string; icon: LucideIcon; end?: boolean; phone?: boolean };


const ADMIN_NAV: NavItem[] = [
  { to: "/admin", label: msg("Overview"), icon: LayoutDashboard, end: true },
  { to: "/admin/employees", label: msg("Employees"), short: msg("Team"), icon: Users },
  { to: "/admin/onboarding", label: msg("Onboarding"), short: msg("Welcome"), icon: HeartHandshake },
  { to: "/admin/certifications", label: msg("Certifications"), short: msg("Certs"), icon: Award },
  { to: "/library", label: msg("Product Library"), short: msg("Library"), icon: BookOpen },
  { to: "/admin/invitations", label: msg("Invitations"), short: msg("Invites"), icon: Mail },
  { to: "/admin/activity", label: msg("Activity"), icon: History },
  { to: "/account", label: msg("Account"), icon: UserRound, phone: false },
];

const EMPLOYEE_NAV: NavItem[] = [
  { to: "/home", label: msg("My training"), icon: GraduationCap },
  { to: "/library", label: msg("Product Library"), short: msg("Library"), icon: BookOpen },
  { to: "/account", label: msg("Account"), icon: UserRound },
];

export function AppShell() {
  const t = useT();
  const profile = useProfile();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const nav = profile.role === "admin" ? ADMIN_NAV : EMPLOYEE_NAV;

  const handleSignOut = async () => {
    await signOut();
    navigate("/sign-in", { replace: true });
  };

  return (
    <div className="min-h-dvh lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-white px-5 pt-9 pb-8 lg:flex">
        <BrandBand className="absolute inset-x-0 top-0" />
        <div className="flex justify-center">
          <Wordmark size="md" align="center" />
        </div>
        <div className="mt-5 flex justify-center">
          <LanguageSwitch />
        </div>
        <p className="eyebrow mt-5 border-t border-line px-1 pt-5 text-muted">
          {profile.role === "admin" ? t("Administrator") : t("Employee portal")}
        </p>
        <nav className="mt-3 flex flex-col gap-0.5" aria-label={t("Main")}>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cx(
                  "relative flex h-11 items-center gap-3 rounded-[3px] px-3 text-[15px] transition-colors",
                  isActive
                    ? "bg-teal-50 font-semibold text-teal-800 before:absolute before:inset-y-2 before:left-0 before:w-[2px] before:bg-teal-700"
                    : "font-medium text-char-600 hover:bg-char-50 hover:text-char-900",
                )
              }
            >
              <item.icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-3 border-t border-line px-1 pt-5">
          <Avatar name={profile.full_name} email={profile.email} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-char-900">{profile.full_name || profile.email}</p>
            <p className="truncate text-xs text-muted">{profile.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="rounded-[3px] p-2 text-muted hover:bg-char-50 hover:text-char-900"
            aria-label={t("Sign out")}
            title={t("Sign out")}
          >
            <LogOut className="size-4.5" />
          </button>
        </div>
      </aside>

      {/* Phone top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur lg:hidden">
        <BrandBand thin />
        <div className="flex h-16 items-center justify-between px-4">
          <Wordmark size="sm" layout="inline" />
          <div className="flex items-center gap-3">
            <LanguageSwitch compact />
            <NavLink to="/account" aria-label={t("Your account")}>
              <Avatar name={profile.full_name} email={profile.email} size="sm" />
            </NavLink>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-7 pb-28 sm:px-6 lg:px-10 lg:pt-12 lg:pb-12">
        <Outlet />
      </main>

      {/* Phone tab bar */}
      <nav aria-label={t("Main")} className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur lg:hidden">
        <ul className="mx-auto flex max-w-lg justify-around">
          {nav
            .filter((item) => item.phone !== false)
            .map((item) => (
              <li key={item.to} className="flex-1">
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cx(
                      "relative flex flex-col items-center gap-1 pt-2.5 pb-1 text-[11px] font-semibold tracking-wide",
                      isActive
                        ? "text-teal-700 before:absolute before:top-0 before:left-1/2 before:h-[2px] before:w-10 before:-translate-x-1/2 before:bg-teal-700"
                        : "text-muted",
                    )
                  }
                >
                  <item.icon className="size-5" strokeWidth={1.75} aria-hidden />
                  <span aria-hidden={item.short ? true : undefined}>{t(item.short ?? item.label)}</span>
                  {item.short && <span className="sr-only">{t(item.label)}</span>}
                </NavLink>
              </li>
            ))}
        </ul>
      </nav>
    </div>
  );
}
