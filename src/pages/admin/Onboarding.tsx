import { ChevronRight, ImagePlus, Lock, Trash2, Upload, Users, Video } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { IntroStatusBadge } from "../../components/admin/PersonalIntroduction";
import { IntroVideo } from "../../components/onboarding/IntroVideo";
import {
  Alert,
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  Spinner,
} from "../../components/ui";
import { formatDate, formatDateTime } from "../../lib/format";
import {
  IMAGE_TYPES,
  VIDEO_TYPES,
  fetchOnboardingOverview,
  removeWelcomeFile,
  setWelcomeVideo,
  uploadWelcomeFile,
  videoFileDuration,
  type OnboardingOverview,
  type VideoSettings,
} from "../../lib/onboarding";
import { friendly } from "../../lib/supabase";
import { useLoad } from "../../lib/useLoad";
import { t, useT } from "../../i18n";

type Busy = "video" | "thumb" | "remove-thumb" | "remove" | null;

function VideoManager({ video, onChange }: { video: VideoSettings; onChange: (v: VideoSettings) => void }) {
  const t = useT();
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const videoInput = useRef<HTMLInputElement>(null);
  const thumbInput = useRef<HTMLInputElement>(null);

  const run = async (kind: Busy, work: () => Promise<string>) => {
    setBusy(kind);
    setError(null);
    setNotice(null);
    try {
      setNotice(await work());
    } catch (e) {
      setError(friendly(e));
    } finally {
      setBusy(null);
    }
  };

  const uploadVideo = (file: File) =>
    run("video", async () => {
      // The video's length is what employees must watch to the end.
      const duration = await videoFileDuration(file);
      const path = await uploadWelcomeFile(file, "video");
      try {
        onChange(await setWelcomeVideo("upload", { videoPath: path, posterPath: video.poster_path, duration }));
      } catch (e) {
        await removeWelcomeFile(path);
        throw e;
      }
      if (video.kind === "upload") await removeWelcomeFile(video.video_path);
      return t("Video uploaded. Employees must watch all of it before they can continue their Introduction.");
    });

  const setThumbnail = (file: File | null) =>
    run(file ? "thumb" : "remove-thumb", async () => {
      const path = file ? await uploadWelcomeFile(file, "thumbnail") : null;
      try {
        onChange(
          await setWelcomeVideo(video.kind, { videoPath: video.video_path, posterPath: path }),
        );
      } catch (e) {
        await removeWelcomeFile(path);
        throw e;
      }
      await removeWelcomeFile(video.poster_path);
      return file ? t("Thumbnail updated.") : t("Thumbnail removed.");
    });

  const removeVideo = () =>
    run("remove", async () => {
      onChange(await setWelcomeVideo("none", { posterPath: video.poster_path }));
      if (video.kind === "upload") await removeWelcomeFile(video.video_path);
      setConfirmRemove(false);
      return t("Video removed. Employees will see a note that it's on its way, and can continue without it.");
    });

  const thumbSource =
    video.poster_path ? t("Your thumbnail image") : video.kind === "upload" ? t("A frame from the video") : t("The academy logo");

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-display text-2xl text-char-900">{t("Introduction video")}</h2>
          <p className="mt-0.5 text-sm text-muted">
            {video.kind === "none"
              ? t("No video yet")
              : t("Last changed {date}", { date: formatDateTime(video.updated_at) }) +
                (video.duration ? t(" · {n} min", { n: Math.round(video.duration / 60) }) : "")}
          </p>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <IntroVideo key={video.updated_at} video={video} mode="free" />
          <p className="mt-2.5 text-xs text-muted">
            {t("Your preview has normal controls. Employees get a player with no skipping or speed-up, and NEXT stays locked until they've watched to the end.")}
          </p>
        </div>

        <div className="space-y-5">
          <div className="space-y-3">
              <p className="flex gap-2 text-sm leading-relaxed text-muted">
                <Lock className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />
                <span>
                  {t("Upload the video file here so the academy can make sure it's watched all the way through (video links can't be checked). MP4 works best (MOV and WebM also play), up to 50 MB. Exporting at 720p keeps most videos under that.")}
                </span>
              </p>
              <input
                ref={videoInput}
                type="file"
                accept={VIDEO_TYPES.join(",")}
                className="sr-only"
                aria-label={t("Choose a video file")}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void uploadVideo(f);
                }}
              />
              <Button variant="primary" loading={busy === "video"} disabled={!!busy} onClick={() => videoInput.current?.click()}>
                <Upload className="size-4" aria-hidden />
                {video.kind === "upload" ? t("Replace video") : t("Upload video")}
              </Button>
              {busy === "video" && <p className="text-xs text-muted">{t("Uploading… a big file can take a minute. Keep this page open.")}</p>}
          </div>

          <div className="border-t border-line pt-5">
            <p className="text-sm font-semibold text-char-900">{t("Thumbnail")}</p>
            <p className="mt-0.5 text-sm text-muted">{t("Shown before they press play. Now using: {source}.", { source: thumbSource })}</p>
            <input
              ref={thumbInput}
              type="file"
              accept={IMAGE_TYPES.join(",")}
              className="sr-only"
              aria-label={t("Choose a thumbnail image")}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void setThumbnail(f);
              }}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" loading={busy === "thumb"} disabled={!!busy} onClick={() => thumbInput.current?.click()}>
                <ImagePlus className="size-4" aria-hidden /> {video.poster_path ? t("Replace thumbnail") : t("Upload thumbnail")}
              </Button>
              {video.poster_path && (
                <Button variant="ghost" size="sm" loading={busy === "remove-thumb"} disabled={!!busy} onClick={() => void setThumbnail(null)}>
                  {t("Remove thumbnail")}
                </Button>
              )}
            </div>
          </div>

          {video.kind !== "none" && (
            <div className="border-t border-line pt-5">
              <Button variant="danger" size="sm" disabled={!!busy} onClick={() => setConfirmRemove(true)}>
                <Trash2 className="size-4" aria-hidden /> {t("Remove video")}
              </Button>
            </div>
          )}

          {error && <Alert tone="error">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}
        </div>
      </div>

      <ConfirmDialog
        open={confirmRemove}
        title={t("Remove the Introduction video?")}
        body={<p>{t("New employees will see a note that the video is on its way, and can continue their Introduction without it.")}</p>}
        confirmLabel={t("Remove video")}
        danger
        busy={busy === "remove"}
        error={confirmRemove ? error : null}
        onConfirm={() => void removeVideo()}
        onCancel={() => setConfirmRemove(false)}
      />
    </Card>
  );
}

function Introductions({ employees }: { employees: OnboardingOverview["employees"] }) {
  const done = employees.filter((e) => e.status === "complete").length;
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-display text-2xl text-char-900">{t("Personal introductions")}</h2>
          <p className="mt-0.5 text-sm text-muted">
            {employees.length
              ? t("{done} of {total} employees finished onboarding", { done, total: employees.length })
              : t("Nobody has joined yet")}
          </p>
        </div>
      </div>
      {employees.length === 0 ? (
        <EmptyState icon={<Users className="size-7" />} title={t("No employees yet")}>
          {t("Once someone accepts their invitation, you can read their introduction here.")}
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line">
          {employees.map((e) => (
            <li key={e.id}>
              <Link
                to={`/admin/employees/${e.id}#introduction`}
                className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-char-50 sm:px-6"
              >
                <Avatar name={e.full_name} email={e.email} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-char-900">{e.full_name || e.email}</p>
                  <p className="truncate text-xs text-muted">
                    {e.completed_at ? t("Completed {date}", { date: formatDate(e.completed_at) }) : e.email}
                    {e.account_status === "deactivated" && t(" · Deactivated")}
                  </p>
                </div>
                <IntroStatusBadge status={e.status} answered={e.answered} short />
                <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function AdminOnboarding() {
  const t = useT();
  const { data, error, loading, setData } = useLoad(fetchOnboardingOverview);

  return (
    <div className="fade-in space-y-6">
      <PageHeader
        title={t("Onboarding")}
        subtitle={t("The Introduction at the top of My Sales Certifications: your welcome video, which employees must watch in full, then a short personal introduction. Training unlocks once they finish.")}
      />
      {loading && !data ? (
        <Spinner label={t("Loading onboarding")} />
      ) : error ? (
        <Alert tone="error">{error}</Alert>
      ) : data ? (
        <>
          <VideoManager video={data.video} onChange={(video) => setData({ ...data, video })} />
          <Introductions employees={data.employees} />
        </>
      ) : (
        <EmptyState icon={<Video className="size-7" />} title={t("Nothing to show")} />
      )}
    </div>
  );
}
