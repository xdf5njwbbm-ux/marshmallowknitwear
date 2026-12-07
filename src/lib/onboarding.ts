// New-employee onboarding (the Introduction): the welcome video, which must be watched in full, and the personal
// introduction. The database decides who still has to onboard, tracks how far each employee has watched the video,
// and keeps training locked until they finish.
import { msg, t } from "../i18n";
import { supabase } from "./supabase";

export type AnswerKey = "about_me" | "hobbies" | "days_off" | "passions" | "fun_fact" | "looking_forward";
export type Answers = Record<AnswerKey, string>;

export type VideoSettings = {
  kind: "none" | "upload";
  video_path: string | null;
  poster_path: string | null;
  /** Length in seconds, read from the file when it was uploaded. */
  duration: number | null;
  updated_at: string;
};

/** How far the signed-in employee has watched the current video (saved on the server). */
export type VideoProgress = {
  required: boolean;
  furthest: number;
  duration: number | null;
  completed: boolean;
  completed_at: string | null;
};

export type OnboardingStatus = {
  required: boolean;
  step: "welcome" | "introduction" | "complete" | "not_needed";
  answers: Answers;
  welcome_seen_at: string | null;
  completed_at: string | null;
  video: VideoSettings;
  video_progress: VideoProgress | null;
};

export type IntroProgress = "not_started" | "in_progress" | "complete";

export type AdminIntroduction = {
  status: IntroProgress;
  answered: number;
  total: number;
  welcome_seen_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  answers: Answers | null;
};

export type OnboardingOverview = {
  video: VideoSettings;
  employees: {
    id: string;
    full_name: string;
    email: string;
    account_status: "active" | "deactivated";
    status: IntroProgress;
    answered: number;
    completed_at: string | null;
  }[];
};

export const MAX_ANSWER = 2000;

// English text; shown with t(). (Answers are kept in the language the employee wrote them in.)
export const QUESTIONS: { key: AnswerKey; title: string; description: string; placeholder: string }[] = [
  {
    key: "about_me",
    title: msg("Tell us a little about yourself."),
    description: msg("Where are you from? How would you describe yourself? Feel free to share anything you'd like us to know."),
    placeholder: msg("I grew up in…"),
  },
  {
    key: "hobbies",
    title: msg("What are two of your favorite hobbies?"),
    description: msg("What do you enjoy doing in your free time?"),
    placeholder: msg("My two favorites are…"),
  },
  {
    key: "days_off",
    title: msg("What do you usually enjoy doing on your days off?"),
    description:
      msg("Do you enjoy going out, spending time with family, traveling, relaxing at home, going to the gym, or something else?"),
    placeholder: msg("On a day off you'll usually find me…"),
  },
  {
    key: "passions",
    title: msg("What are some things you're passionate about?"),
    description: msg("Tell us about something you genuinely enjoy or something you're working toward in life."),
    placeholder: msg("I really care about…"),
  },
  {
    key: "fun_fact",
    title: msg("What's one interesting or fun fact about yourself?"),
    description: msg("Share something your coworkers might not know about you!"),
    placeholder: msg("Most people don't know that…"),
  },
  {
    key: "looking_forward",
    title: msg("What are you most looking forward to about joining our team?"),
    description: msg("We'd love to hear what you're excited about and what you hope to accomplish here."),
    placeholder: msg("I'm excited to…"),
  },
];

export const EMPTY_ANSWERS: Answers = {
  about_me: "",
  hobbies: "",
  days_off: "",
  passions: "",
  fun_fact: "",
  looking_forward: "",
};

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data as T;
}

// Employee
export async function fetchOnboarding(): Promise<OnboardingStatus> {
  try {
    return await rpc<OnboardingStatus>("onboarding_status");
  } catch (e) {
    // Until the onboarding database update is installed, don't block anyone's training.
    if ((e as { code?: string })?.code === "PGRST202") {
      return {
        required: false,
        step: "not_needed",
        answers: { ...EMPTY_ANSWERS },
        welcome_seen_at: null,
        completed_at: null,
        video: { kind: "none", video_path: null, poster_path: null, duration: null, updated_at: new Date().toISOString() },
        video_progress: null,
      };
    }
    throw e;
  }
}
export const saveOnboarding = (answers: Partial<Answers>, welcomeSeen = false) =>
  rpc<OnboardingStatus>("onboarding_save", { p_answers: answers, p_welcome_seen: welcomeSeen });
/** Reports where the player is. The server only counts progress made at playback speed. */
export const saveVideoProgress = (position: number, duration: number | null) =>
  rpc<VideoProgress>("onboarding_video_progress", {
    p_position: Math.max(0, Math.round(position * 1000) / 1000),
    p_duration: duration && Number.isFinite(duration) && duration > 0 ? Math.round(duration * 1000) / 1000 : null,
  });
export const completeOnboarding = (answers: Answers) =>
  rpc<{ completed_at: string; start: { category: string; lesson: string } | null }>("onboarding_complete", {
    p_answers: answers,
  });

// Administrator
export const fetchOnboardingOverview = () => rpc<OnboardingOverview>("admin_onboarding_overview");
export const fetchIntroduction = (user: string) => rpc<AdminIntroduction>("admin_employee_introduction", { p_user: user });
export const setWelcomeVideo = (
  kind: VideoSettings["kind"],
  opts: { videoPath?: string | null; posterPath?: string | null; duration?: number | null } = {},
) =>
  rpc<VideoSettings>("admin_set_onboarding_video", {
    p_kind: kind,
    p_video_path: opts.videoPath ?? null,
    p_poster_path: opts.posterPath ?? null,
    p_duration: opts.duration ? Math.round(opts.duration * 1000) / 1000 : null,
  });

/** Reads a video file's length (seconds) in the browser before uploading it. Null if the browser can't tell. */
export function videoFileDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    const done = (d: number | null) => {
      URL.revokeObjectURL(url);
      resolve(d);
    };
    v.preload = "metadata";
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) && v.duration > 0 ? v.duration : null);
    v.onerror = () => done(null);
    window.setTimeout(() => done(null), 15000);
    v.src = url;
  });
}

// ---------------------------------------------------------------------------
// Video files (private storage bucket: signed-in members can watch, only the administrator uploads)
// ---------------------------------------------------------------------------
export const MEDIA_BUCKET = "onboarding-media";
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const EXT: Record<string, string> = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Uploads a welcome video or thumbnail and returns its storage path. */
export async function uploadWelcomeFile(file: File, kind: "video" | "thumbnail"): Promise<string> {
  const types = kind === "video" ? VIDEO_TYPES : IMAGE_TYPES;
  const limit = kind === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (!types.includes(file.type)) {
    throw new Error(kind === "video" ? t("Choose an MP4, MOV or WebM video.") : t("Choose a JPG, PNG or WebP image."));
  }
  if (file.size > limit) {
    throw new Error(
      kind === "video"
        ? t("That video is over 50 MB. Export it smaller (for example 720p) and upload it again.")
        : t("That image is over 5 MB. Choose a smaller one."),
    );
  }
  const path = `welcome/${Date.now()}-${kind === "video" ? "welcome" : "thumbnail"}.${EXT[file.type]}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  return path;
}

/** Best-effort clean-up of a replaced file. */
export async function removeWelcomeFile(path: string | null | undefined) {
  if (!path) return;
  await supabase.storage.from(MEDIA_BUCKET).remove([path]);
}

export async function signedMediaUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrl(path, 4 * 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}
