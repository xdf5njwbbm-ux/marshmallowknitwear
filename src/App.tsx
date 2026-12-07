import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import { PublicOnly, RequireAuth, RootRedirect } from "./auth/guards";
import { LibraryGate, OnboardingGate } from "./auth/OnboardingGate";
import { AppShell } from "./components/AppShell";
import { FullScreenSpinner } from "./components/ui";
import { LanguageProvider, LanguageScope } from "./i18n/LanguageProvider";
import { isConfigured } from "./lib/supabase";
import { NarrationProvider } from "./narration/NarrationProvider";
import { NotFound, SetupNeeded } from "./pages/Misc";

const SignIn = lazy(() => import("./pages/auth/SignIn"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const AcceptInvite = lazy(() => import("./pages/auth/AcceptInvite"));
const EmployeeHome = lazy(() => import("./pages/employee/EmployeeHome"));
const CertCategory = lazy(() => import("./pages/employee/CertCategory"));
const Lesson = lazy(() => import("./pages/employee/Lesson"));
const Assessment = lazy(() => import("./pages/employee/Assessment"));
const Account = lazy(() => import("./pages/Account"));
const Overview = lazy(() => import("./pages/admin/Overview"));
const Employees = lazy(() => import("./pages/admin/Employees"));
const EmployeeDetail = lazy(() => import("./pages/admin/EmployeeDetail"));
const Invitations = lazy(() => import("./pages/admin/Invitations"));
const Activity = lazy(() => import("./pages/admin/Activity"));
const Certifications = lazy(() => import("./pages/admin/Certifications"));
const EmployeeCertifications = lazy(() => import("./pages/admin/EmployeeCertifications"));
const AttemptReview = lazy(() => import("./pages/admin/AttemptReview"));
const AdminOnboarding = lazy(() => import("./pages/admin/Onboarding"));
const Translations = lazy(() => import("./pages/admin/Translations"));
const OnboardingLayout = lazy(() => import("./pages/onboarding/OnboardingLayout"));
const Welcome = lazy(() => import("./pages/onboarding/Welcome"));
const AboutYou = lazy(() => import("./pages/onboarding/AboutYou"));
const LibraryHome = lazy(() => import("./pages/library/LibraryHome"));
const LibraryGuide = lazy(() => import("./pages/library/LibraryGuide"));
const LibraryCategory = lazy(() => import("./pages/library/LibraryCategory"));
const LibraryProduct = lazy(() => import("./pages/library/LibraryProduct"));

const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

export default function App() {
  if (!isConfigured) {
    return (
      <BrowserRouter basename={basename}>
        <SetupNeeded />
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter basename={basename}>
      <AuthProvider>
        {/* English / Español, saved per person (see i18n/). */}
        <LanguageProvider>
        {/* Reads lessons and other learning pages aloud (see narration/). */}
        <NarrationProvider>
          <Suspense fallback={<FullScreenSpinner />}>
            <LanguageScope>
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/sign-in" element={<PublicOnly><SignIn /></PublicOnly>} />
              <Route path="/forgot-password" element={<PublicOnly><ForgotPassword /></PublicOnly>} />
              {/* These two work from a one-time link, even if someone is already signed in on the device. */}
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/accept-invite" element={<AcceptInvite />} />

              <Route element={<RequireAuth><AppShell /></RequireAuth>}>
                <Route path="/account" element={<Account />} />
              </Route>
              {/* The Introduction, opened from My Sales Certifications: the welcome and required video, then a
                  personal introduction. Training waits until both are done. */}
              <Route element={<RequireAuth role="employee"><OnboardingLayout /></RequireAuth>}>
                <Route path="/introduction" element={<Welcome />} />
                <Route path="/introduction/about-you" element={<AboutYou />} />
              </Route>
              <Route path="/welcome" element={<Navigate to="/introduction" replace />} />
              <Route path="/welcome/about-you" element={<Navigate to="/introduction/about-you" replace />} />
              <Route element={<RequireAuth role="employee"><AppShell /></RequireAuth>}>
                <Route path="/home" element={<EmployeeHome />} />
              </Route>
              <Route element={<RequireAuth role="employee"><OnboardingGate><AppShell /></OnboardingGate></RequireAuth>}>
                <Route path="/certifications/:category" element={<CertCategory />} />
                <Route path="/certifications/:category/lessons/:lessonId" element={<Lesson />} />
                <Route path="/certifications/:category/assessments/:assessmentId" element={<Assessment />} />
              </Route>
              <Route element={<RequireAuth><LibraryGate><AppShell /></LibraryGate></RequireAuth>}>
                <Route path="/library" element={<LibraryHome />} />
                <Route path="/library/guide" element={<LibraryGuide />} />
                <Route path="/library/:category" element={<LibraryCategory />} />
                <Route path="/library/:category/:productId" element={<LibraryProduct />} />
              </Route>
              <Route element={<RequireAuth role="admin"><AppShell /></RequireAuth>}>
                <Route path="/admin" element={<Overview />} />
                <Route path="/admin/employees" element={<Employees />} />
                <Route path="/admin/employees/:id" element={<EmployeeDetail />} />
                <Route path="/admin/invitations" element={<Invitations />} />
                <Route path="/admin/activity" element={<Activity />} />
                <Route path="/admin/certifications" element={<Certifications />} />
                <Route path="/admin/translations" element={<Translations />} />
                <Route path="/admin/employees/:id/certifications" element={<EmployeeCertifications />} />
                <Route path="/admin/attempts/:id" element={<AttemptReview />} />
                <Route path="/admin/lessons/:lessonId" element={<Lesson />} />
                <Route path="/admin/onboarding" element={<AdminOnboarding />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
            </LanguageScope>
          </Suspense>
        </NarrationProvider>
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
