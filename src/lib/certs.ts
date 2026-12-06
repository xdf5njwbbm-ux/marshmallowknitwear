// Category certifications: types and calls. Every call is a database function that checks who's calling,
// grades on the server and never returns answer keys to employees.
import { supabase } from "./supabase";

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
  { value: "product_changes", label: "Product category changes" },
  { value: "new_collections", label: "New manufacturer collections" },
  { value: "financing_terms", label: "Financing terms changed" },
  { value: "protection_plan_terms", label: "Protection plan terms changed" },
  { value: "sales_policies", label: "New company sales policies" },
  { value: "other", label: "Something else" },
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

// Labels
export const STATUS_LABEL: Record<CertStatus, string> = {
  locked: "Locked",
  in_progress: "In progress",
  exam_required: "Exam required",
  failed: "Failed",
  certified: "Certified",
  suspended: "Suspended",
};

export const KIND_LABEL: Record<AssessmentKind, string> = {
  lesson_check: "Knowledge check",
  identification: "Identification",
  configuration: "Configuration",
  materials: "Materials",
  brand: "Brand",
  scenario: "Customer scenarios",
  protection_plan: "Protection plan",
  final: "Final exam",
};

export const EVENT_LABEL: Record<string, string> = {
  lesson_completed: "Finished a lesson",
  assessment_passed: "Passed",
  assessment_failed: "Didn't pass",
  certified: "Certified",
  authorization_removed: "Authorization removed",
  suspended: "Authorization suspended",
  reinstated: "Authorization reinstated",
  retake_required: "Retake required",
  training_assigned: "Training assigned",
  retraining_required: "Retraining required",
};

/** One readable line for a history entry. */
export function describeEvent(e: CertEvent): string {
  const d = e.detail as Record<string, unknown>;
  const title = typeof d.title === "string" ? d.title : "";
  switch (e.event) {
    case "lesson_completed":
      return `Finished “${title}”`;
    case "assessment_passed":
      return `Passed “${title}” with ${d.score}%`;
    case "assessment_failed":
      return `Scored ${d.score}% on “${title}” (needed ${d.pass_percent}%)`;
    case "certified":
      return "Certified: authorized to sell this category";
    case "authorization_removed":
      return `Authorization removed${d.note ? `: ${d.note}` : ""}`;
    case "suspended":
      return `Authorization suspended: ${d.reason}`;
    case "reinstated":
      return `Authorization reinstated: ${d.reason}`;
    case "retake_required":
      return `Retake required for “${title}”: ${d.reason}`;
    case "training_assigned":
      return `Training assigned (${Array.isArray(d.lessons) ? d.lessons.join(", ") : "lessons"}): ${d.reason}`;
    case "retraining_required":
      return `Retraining required: ${d.reason}`;
    default:
      return e.event.replace(/_/g, " ");
  }
}
