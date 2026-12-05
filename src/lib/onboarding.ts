// New-employee onboarding: the owner's welcome video and the personal introduction.
// The database decides who still has to onboard and keeps training locked until they finish.
import { supabase } from "./supabase";

export type AnswerKey = "about_me" | "hobbies" | "days_off" | "passions" | "fun_fact" | "looking_forward";
export type Answers = Record<AnswerKey, string>;

export type VideoSettings = {
  kind: "none" | "upload" | "embed";
  video_path: string | null;
  embed_url: string | null;
  poster_path: string | null;
  updated_at: string;
};

export type OnboardingStatus = {
  required: boolean;
  step: "welcome" | "introduction" | "complete" | "not_needed";
  answers: Answers;
  welcome_seen_at: string | null;
  completed_at: string | null;
  video: VideoSettings;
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

export const QUESTIONS: { key: AnswerKey; title: string; description: string; placeholder: string }[] = [
  {
    key: "about_me",
    title: "Tell us a little about yourself.",
    description: "Where are you from? How would you describe yourself? Feel free to share anything you'd like us to know.",
    placeholder: "I grew up in…",
  },
  {
    key: "hobbies",
    title: "What are two of your favorite hobbies?",
    description: "What do you enjoy doing in your free time?",
    placeholder: "My two favorites are…",
  },
  {
    key: "days_off",
    title: "What do you usually enjoy doing on your days off?",
    description:
      "Do you enjoy going out, spending time with family, traveling, relaxing at home, going to the gym, or something else?",
    placeholder: "On a day off you'll usually find me…",
  },
  {
    key: "passions",
    title: "What are some things you're passionate about?",
    description: "Tell us about something you genuinely enjoy or something you're working toward in life.",
    placeholder: "I really care about…",
  },
  {
    key: "fun_fact",
    title: "What's one interesting or fun fact about yourself?",
    description: "Share something your coworkers might not know about you!",
    placeholder: "Most people don't know that…",
  },
  {
    key: "looking_forward",
    title: "What are you most looking forward to about joining our team?",
    description: "We'd love to hear what you're excited about and what you hope to accomplish here.",
    placeholder: "I'm excited to…",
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
        video: { kind: "none", video_path: null, embed_url: null, poster_path: null, updated_at: new Date().toISOString() },
      };
    }
    throw e;
  }
}
export const saveOnboarding = (answers: Partial<Answers>, welcomeSeen = false) =>
  rpc<OnboardingStatus>("onboarding_save", { p_answers: answers, p_welcome_seen: welcomeSeen });
export const completeOnboarding = (answers: Answers) =>
  rpc<{ completed_at: string; start: { category: string; lesson: string } | null }>("onboarding_complete", {
    p_answers: answers,
  });

// Administrator
export const fetchOnboardingOverview = () => rpc<OnboardingOverview>("admin_onboarding_overview");
export const fetchIntroduction = (user: string) => rpc<AdminIntroduction>("admin_employee_introduction", { p_user: user });
export const setWelcomeVideo = (
  kind: VideoSettings["kind"],
  opts: { videoPath?: string | null; embedUrl?: string | null; posterPath?: string | null } = {},
) =>
  rpc<VideoSettings>("admin_set_onboarding_video", {
    p_kind: kind,
    p_video_path: opts.videoPath ?? null,
    p_embed_url: opts.embedUrl ?? null,
    p_poster_path: opts.posterPath ?? null,
  });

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
    throw new Error(kind === "video" ? "Choose an MP4, MOV or WebM video." : "Choose a JPG, PNG or WebP image.");
  }
  if (file.size > limit) {
    throw new Error(
      kind === "video"
        ? "That video is over 50 MB. Upload it to YouTube or Vimeo as unlisted and use the link instead."
        : "That image is over 5 MB. Choose a smaller one.",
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

/** Turns a YouTube, Vimeo or Loom link into an embeddable player address (and a thumbnail when known). */
export function parseVideoLink(raw: string): { src: string; thumbnail: string | null; site: string } | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    let id: string | null = null;
    if (host === "youtu.be") id = parts[0] ?? null;
    else if (parts[0] === "watch") id = url.searchParams.get("v");
    else if (["embed", "shorts", "live", "v"].includes(parts[0] ?? "")) id = parts[1] ?? null;
    if (!id || !/^[\w-]{6,20}$/.test(id)) return null;
    return {
      site: "YouTube",
      src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const nums = parts.filter((p) => /^\d+$/.test(p));
    const id = nums[0];
    if (!id) return null;
    // Unlisted Vimeo links carry a privacy hash: vimeo.com/123/abc or ?h=abc.
    const after = parts[parts.indexOf(id) + 1];
    const hash = url.searchParams.get("h") ?? (after && /^[\da-f]+$/i.test(after) ? after : null);
    return {
      site: "Vimeo",
      src: `https://player.vimeo.com/video/${id}?autoplay=1${hash ? `&h=${hash}` : ""}`,
      thumbnail: null,
    };
  }
  if (host === "loom.com") {
    const id = parts[0] === "share" || parts[0] === "embed" ? parts[1] : null;
    if (!id || !/^[\da-f]{16,64}$/i.test(id)) return null;
    return { site: "Loom", src: `https://www.loom.com/embed/${id}?autoplay=1`, thumbnail: null };
  }
  return null;
}
