// Category certifications: types and calls. Every call is a database function that checks who's calling,
// grades on the server and never returns answer keys to employees.
import { supabase } from "./supabase";
import { getLanguage, msg, t } from "../i18n";

export type CertStatus = "locked" | "in_progress" | "exam_required" | "failed" | "certified" | "suspended";
export type ItemState =
  | "locked"
  | "available"
  | "completed"
  | "passed"
  | "review_required"
  | "retake_available"
  | "awaiting_content"
  | "preview";
export type AssessmentKind =
  | "lesson_check"
  | "identification"
  | "configuration"
  | "materials"
  | "brand"
  | "scenario"
  | "protection_plan"
  | "final";

export type CertCategoryInfo = {
  id: string;
  name: string;
  description: string;
  published: boolean;
  sort_order: number;
  cycle: number;
  cycle_started_at: string;
  cycle_reason: string | null;
};

export type CertCounts = {
  lessons_done: number;
  lessons_total: number;
  checks_passed: number;
  checks_total: number;
  exams_passed: number;
  exams_total: number;
};

export type CertSummary = {
  category: CertCategoryInfo;
  status: CertStatus;
  authorized: boolean;
  complete: boolean;
  certified_at: string | null;
  suspension: { reason: string; suspended_at: string } | null;
  counts: CertCounts;
  blockers: string[];
  /** Review account: everything opens in any order. Nothing is passed for it. */
  preview_access?: boolean;
};

export type CertCheck = {
  id: string;
  title: string;
  kind: AssessmentKind;
  state: ItemState;
  required: boolean;
  pass_percent: number;
  question_count: number;
  best_score: number | null;
  last_score: number | null;
  last_attempt_id: string | null;
  open_attempt_id: string | null;
  locked_reason: string | null;
};

export type CertLessonItem = {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  sort_order: number;
  required: boolean;
  content_status: "published" | "awaiting_content";
  awaiting_note: string | null;
  state: ItemState;
  completed_at: string | null;
  assigned_reason: string | null;
  check: CertCheck | null;
};

export type CertAssessmentItem = {
  id: string;
  kind: AssessmentKind;
  title: string;
  description: string;
  pass_percent: number;
  question_count: number;
  required: boolean;
  content_status: "published" | "awaiting_content";
  awaiting_note: string | null;
  state: ItemState;
  locked_reason: string | null;
  best_score: number | null;
  last_score: number | null;
  last_passed: boolean | null;
  last_attempt_id: string | null;
  open_attempt_id: string | null;
  assigned_reason: string | null;
  attempts: number;
};

export type CertEvent = {
  event: string;
  detail: Record<string, unknown>;
  cycle: number;
  created_at: string;
  category_id?: string;
  by_admin?: boolean;
};

export type FailedQuestion = {
  assessment_title: string;
  attempt_id: string;
  submitted_at: string;
  prompt: string;
  your_answer: string | null;
  explanation: string;
};

export type CertDetail = CertSummary & {
  lessons: CertLessonItem[];
  assessments: CertAssessmentItem[];
  failed_questions?: FailedQuestion[];
  history?: CertEvent[];
};

export type LessonPayload = {
  lesson: {
    id: string;
    title: string;
    summary: string;
    minutes: number;
    topics: string[];
    content_status: "published" | "awaiting_content";
    awaiting_note: string | null;
    body: string | null;
    /** For a Spanish reader: "missing" when this lesson isn't translated yet (it's shown in English). */
    translation?: "ok" | "missing" | null;
  };
  category: { id: string; name: string };
  state: ItemState;
  completed_at: string | null;
  assigned_reason: string | null;
  check: CertCheck | null;
  position: number;
  total: number;
  prev_id: string | null;
  next_id: string | null;
  preview: boolean;
};

export type AttemptQuestion = { id: string; prompt: string; options: { id: string; text: string }[] };

export type AttemptPayload = {
  /** For a Spanish reader: "missing" when some questions aren't translated yet (they're shown in English). */
  translation?: "ok" | "missing" | null;
  attempt_id: string;
  started_at: string;
  submitted_at: string | null;
  assessment: {
    id: string;
    kind: AssessmentKind;
    title: string;
    description: string;
    pass_percent: number;
    question_count: number;
    category_id: string;
    lesson_id: string | null;
  };
  questions: AttemptQuestion[];
  answers: Record<string, string>;
};

export type SubmitResult = {
  attempt_id: string;
  score: number;
  passed: boolean;
  correct: number;
  total: number;
  missed: number;
  pass_percent: number;
  assessment: { id: string; title: string; kind: AssessmentKind; lesson_id: string | null };
  category_id: string;
  status: CertStatus;
  newly_certified: boolean;
};

export type ReviewResult = {
  attempt_id: string;
  submitted_at: string;
  score: number;
  passed: boolean;
  correct: number;
  total: number;
  pass_percent: number;
  invalidated: boolean;
  assessment: { id: string; title: string; kind: AssessmentKind; category_id: string; lesson_id: string | null };
  missed: { question_id: string; prompt: string; your_answer: string | null; explanation: string }[];
};

export type MatrixCell = { status: CertStatus; authorized: boolean; certified_at: string | null; counts: CertCounts };

export type MatrixData = {
  categories: (CertCategoryInfo & { lessons: number; awaiting: number })[];
  employees: {
    id: string;
    full_name: string;
    email: string;
    account_status: "active" | "deactivated";
    cells: Record<string, MatrixCell>;
  }[];
};

export type AdminAttemptRow = {
  id: string;
  assessment_id: string;
  title: string;
  kind: AssessmentKind;
  cycle: number;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  passed: boolean | null;
  correct: number | null;
  total: number | null;
  pass_percent: number;
  reviewed_at: string | null;
  invalidated_at: string | null;
  invalidated_reason: string | null;
  abandoned_at: string | null;
};

export type AdminCategoryDetail = CertDetail & {
  attempts: AdminAttemptRow[];
  suspensions: { reason: string; suspended_at: string; lifted_at: string | null; lift_reason: string | null }[];
  assignments: {
    kind: "lesson" | "retake";
    reason: string;
    assigned_at: string;
    completed_at: string | null;
    cycle: number;
    title: string;
  }[];
};

export type AdminEmployeeCerts = {
  employee: { id: string; full_name: string; email: string; status: "active" | "deactivated"; created_at: string };
  categories: AdminCategoryDetail[];
  history: CertEvent[];
};

export type AdminAttempt = {
  attempt: {
    id: string;
    cycle: number;
    started_at: string;
    submitted_at: string | null;
    score: number | null;
    passed: boolean | null;
    correct: number | null;
    total: number | null;
    pass_percent: number;
    reviewed_at: string | null;
    invalidated_at: string | null;
    invalidated_reason: string | null;
    abandoned_at: string | null;
  };
  assessment: { id: string; title: string; kind: AssessmentKind; category_id: string };
  employee: { id: string; full_name: string; email: string };
  questions: {
    id: string;
    prompt: string;
    options: { id: string; text: string }[];
    correct_option: string;
    chosen_option: string | null;
    is_correct: boolean | null;
    explanation: string;
  }[];
};

export type RetrainingKind =
  | "product_changes"
  | "new_collections"
  | "financing_terms"
  | "protection_plan_terms"
  | "sales_policies"
  | "other";

export const RETRAINING_KINDS: { value: RetrainingKind; label: string }[] = [
  { value: "product_changes", label: msg("Product category changes") },
  { value: "new_collections", label: msg("New manufacturer collections") },
  { value: "financing_terms", label: msg("Financing terms changed") },
  { value: "protection_plan_terms", label: msg("Protection plan terms changed") },
  { value: "sales_policies", label: msg("New company sales policies") },
  { value: "other", label: msg("Something else") },
];

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data as T;
}

// Employee
export const fetchMyCertifications = () => rpc<CertSummary[]>("cert_my_overview");
export const fetchMyCategory = (category: string) => rpc<CertDetail>("cert_my_category", { p_category: category });
export const fetchLesson = (lesson: string) => rpc<LessonPayload>("cert_get_lesson", { p_lesson: lesson });
export const completeLesson = (lesson: string) =>
  rpc<{ ok: boolean; already: boolean; status: CertStatus }>("cert_complete_lesson", { p_lesson: lesson });
export const startAttempt = (assessment: string) => rpc<AttemptPayload>("cert_start_attempt", { p_assessment: assessment });
export const saveAnswer = (attempt: string, question: string, option: string) =>
  rpc<{ saved: boolean }>("cert_save_answer", { p_attempt: attempt, p_question: question, p_option: option });
export const submitAttempt = (attempt: string) => rpc<SubmitResult>("cert_submit_attempt", { p_attempt: attempt });
export const reviewAttempt = (attempt: string) => rpc<ReviewResult>("cert_review_attempt", { p_attempt: attempt });

// Administrator
export const fetchCertMatrix = () => rpc<MatrixData>("admin_cert_matrix");

/** Training content an employee reading in Español would see in English. */
export type TranslationGap = {
  kind: "category" | "lesson" | "assessment" | "question";
  key: string;
  category_id: string;
  label: string;
  /** missing: never translated. out_of_date: the English changed after it was translated. */
  status: "missing" | "out_of_date";
};
export type TranslationReport = { locale: "es"; checked: number; gaps: TranslationGap[] };
export const fetchTranslationGaps = () => rpc<TranslationReport>("admin_translation_gaps");
export const fetchEmployeeCerts = (user: string) => rpc<AdminEmployeeCerts>("admin_cert_employee", { p_user: user });
export const fetchAdminAttempt = (attempt: string) => rpc<AdminAttempt>("admin_cert_attempt", { p_attempt: attempt });
export const assignTraining = (user: string, lessons: string[], reason: string) =>
  rpc<CertDetail>("admin_cert_assign_training", { p_user: user, p_lessons: lessons, p_reason: reason });
export const requireRetake = (user: string, assessment: string, reason: string) =>
  rpc<CertDetail>("admin_cert_require_retake", { p_user: user, p_assessment: assessment, p_reason: reason });
export const suspendCategory = (user: string, category: string, reason: string) =>
  rpc<CertDetail>("admin_cert_suspend", { p_user: user, p_category: category, p_reason: reason });
export const reinstateCategory = (user: string, category: string, reason: string) =>
  rpc<CertDetail>("admin_cert_reinstate", { p_user: user, p_category: category, p_reason: reason });
export const requireRetraining = (category: string, kind: RetrainingKind, reason: string) =>
  rpc<{ category: string; cycle: number; employees_affected: number }>("admin_cert_require_retraining", {
    p_category: category,
    p_kind: kind,
    p_reason: reason,
  });

/** A category name short enough for a table column: "Bedroom", "Dormitorio". */
export function shortCategoryName(name: string): string {
  if (getLanguage() === "es") {
    const s = name.replace(/^Muebles de /, "").replace(/ y ocasionales$/, "").replace(/ y ropa de cama$/, "");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  return name.replace(/ Furniture$| and Occasional Furniture$| and Bedding$/, "");
}

// Labels
export const STATUS_LABEL: Record<CertStatus, string> = {
  locked: msg("Locked"),
  in_progress: msg("In progress"),
  exam_required: msg("Exam required"),
  failed: msg("Failed"),
  certified: msg("Certified"),
  suspended: msg("Suspended"),
};

export const KIND_LABEL: Record<AssessmentKind, string> = {
  lesson_check: msg("Knowledge check"),
  identification: msg("Identification"),
  configuration: msg("Configuration"),
  materials: msg("Materials"),
  brand: msg("Brand"),
  scenario: msg("Customer scenarios"),
  protection_plan: msg("Protection plan"),
  final: msg("Final exam"),
};

export const EVENT_LABEL: Record<string, string> = {
  lesson_completed: msg("Finished a lesson"),
  assessment_passed: msg("Passed"),
  assessment_failed: msg("Didn't pass"),
  certified: msg("Certified"),
  authorization_removed: msg("Authorization removed"),
  suspended: msg("Authorization suspended"),
  reinstated: msg("Authorization reinstated"),
  retake_required: msg("Retake required"),
  training_assigned: msg("Training assigned"),
  retraining_required: msg("Retraining required"),
};

/** One readable line for a history entry. */
export function describeEvent(e: CertEvent): string {
  const d = e.detail as Record<string, unknown>;
  const title = typeof d.title === "string" ? d.title : "";
  const reason = String(d.reason ?? "");
  switch (e.event) {
    case "lesson_completed":
      return t("Finished “{title}”", { title });
    case "assessment_passed":
      return t("Passed “{title}” with {score}%", { title, score: String(d.score) });
    case "assessment_failed":
      return t("Scored {score}% on “{title}” (needed {pass}%)", { title, score: String(d.score), pass: String(d.pass_percent) });
    case "certified":
      return t("Certified: authorized to sell this category");
    case "authorization_removed":
      return d.note ? t("Authorization removed: {note}", { note: String(d.note) }) : t("Authorization removed");
    case "suspended":
      return t("Authorization suspended: {reason}", { reason });
    case "reinstated":
      return t("Authorization reinstated: {reason}", { reason });
    case "retake_required":
      return t("Retake required for “{title}”: {reason}", { title, reason });
    case "training_assigned":
      return t("Training assigned ({lessons}): {reason}", {
        lessons: Array.isArray(d.lessons) ? d.lessons.join(", ") : t("lessons"),
        reason,
      });
    case "retraining_required":
      return t("Retraining required: {reason}", { reason });
    default:
      return e.event.replace(/_/g, " ");
  }
}
