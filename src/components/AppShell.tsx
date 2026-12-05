import { Award, GraduationCap, History, LayoutDashboard, LogOut, Mail, UserRound, Users, type LucideIcon } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth, useProfile } from "../auth/AuthProvider";
import { Wordmark } from "./Brand";
import { Avatar, cx } from "./ui";

// `phone: false` keeps an item out of the phone tab bar (the avatar in the top bar opens Account).
type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean; phone?: boolean };

const ADMIN_NAV: NavItem[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/employees", label: "Employees", icon: Users },
  { to: "/admin/certifications", label: "Certifications", icon: Award },
  { to: "/admin/invitations", label: "Invitations", icon: Mail },
  { to: "/admin/activity", label: "Activity", icon: History },
  { to: "/account", label: "Account", icon: UserRound, phone: false },
];

const EMPLOYEE_NAV: NavItem[] = [
  { to: "/home", label: "My training", icon: GraduationCap },
  { to: "/account", label: "Account", icon: UserRound },
];

export function AppShell() {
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
      <aside className="navy-grain sticky top-0 hidden h-dvh w-64 shrink-0 flex-col px-5 py-7 lg:flex">
        <Wordmark size="sm" />
        <p className="mt-3 text-xs font-semibold tracking-wider text-white/45 uppercase">
          {profile.role === "admin" ? "Administrator" : "Employee portal"}
        </p>
        <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cx(
                  "flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition-colors",
                  isActive ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cx("size-5", isActive ? "text-gold-400" : "")} aria-hidden />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/5 p-3">
          <Avatar name={profile.full_name} email={profile.email} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{profile.full_name || profile.email}</p>
            <p className="truncate text-xs text-white/50">{profile.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="size-4.5" />
          </button>
        </div>
      </aside>

      {/* Phone top bar */}
      <header className="navy-grain sticky top-0 z-30 flex h-16 items-center justify-between px-5 lg:hidden">
        <Wordmark size="sm" />
        <NavLink to="/account" aria-label="Your account">
          <Avatar name={profile.full_name} email={profile.email} size="sm" />
        </NavLink>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-12">
        <Outlet />
      </main>

      {/* Phone tab bar */}
      <nav
        aria-label="Main"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pt-1.5 backdrop-blur lg:hidden"
      >
        <ul className="mx-auto flex max-w-lg justify-around">
          {nav.filter((item) => item.phone !== false).map((item) => (
            <li key={item.to} className="flex-1">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cx(
                    "flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold",
                    isActive ? "text-navy-900" : "text-muted",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={cx("grid h-7 w-12 place-items-center rounded-full", isActive && "bg-gold-200/70")}>
                      <item.icon className="size-5" aria-hidden />
                    </span>
                    {item.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
