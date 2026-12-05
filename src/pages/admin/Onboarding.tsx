import { ChevronRight, ImagePlus, Link2, Trash2, Upload, Users, Video } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { IntroStatusBadge } from "../../components/admin/PersonalIntroduction";
import { WelcomeVideo } from "../../components/onboarding/WelcomeVideo";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Chips,
  ConfirmDialog,
  EmptyState,
  Field,
  PageHeader,
  Spinner,
} from "../../components/ui";
import { formatDate, formatDateTime } from "../../lib/format";
import {
  IMAGE_TYPES,
  VIDEO_TYPES,
  fetchOnboardingOverview,
  parseVideoLink,
  removeWelcomeFile,
  setWelcomeVideo,
  uploadWelcomeFile,
  type OnboardingOverview,
  type VideoSettings,
} from "../../lib/onboarding";
import { friendly } from "../../lib/supabase";
import { useLoad } from "../../lib/useLoad";

type Busy = "video" | "link" | "thumb" | "remove-thumb" | "remove" | null;

function VideoManager({ video, onChange }: { video: VideoSettings; onChange: (v: VideoSettings) => void }) {
  const [source, setSource] = useState<"upload" | "link">(video.kind === "embed" ? "link" : "upload");
  const [link, setLink] = useState(video.embed_url ?? "");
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
      const path = await uploadWelcomeFile(file, "video");
      try {
        onChange(await setWelcomeVideo("upload", { videoPath: path, posterPath: video.poster_path }));
      } catch (e) {
        await removeWelcomeFile(path);
        throw e;
      }
      if (video.kind === "upload") await removeWelcomeFile(video.video_path);
      return "Video uploaded. New employees will see it on their welcome page.";
    });

  const saveLink = (e: FormEvent) => {
    e.preventDefault();
    if (!parseVideoLink(link)) {
      setError("That link isn't a YouTube, Vimeo or Loom video. Copy the link from the video's Share button.");
      return;
    }
    void run("link", async () => {
      onChange(await setWelcomeVideo("embed", { embedUrl: link.trim(), posterPath: video.poster_path }));
      if (video.kind === "upload") await removeWelcomeFile(video.video_path);
      return "Video link saved. New employees will see it on their welcome page.";
    });
  };

  const setThumbnail = (file: File | null) =>
    run(file ? "thumb" : "remove-thumb", async () => {
      const path = file ? await uploadWelcomeFile(file, "thumbnail") : null;
      try {
        onChange(
          await setWelcomeVideo(video.kind, { videoPath: video.video_path, embedUrl: video.embed_url, posterPath: path }),
        );
      } catch (e) {
        await removeWelcomeFile(path);
        throw e;
      }
      await removeWelcomeFile(video.poster_path);
      return file ? "Thumbnail updated." : "Thumbnail removed.";
    });

  const removeVideo = () =>
    run("remove", async () => {
      onChange(await setWelcomeVideo("none", { posterPath: video.poster_path }));
      if (video.kind === "upload") await removeWelcomeFile(video.video_path);
      setConfirmRemove(false);
      return "Video removed. Employees will see a note that it's on its way.";
    });

  const thumbSource =
    video.poster_path ? "Your thumbnail image" : video.kind === "embed" ? "The video site's thumbnail" : video.kind === "upload" ? "A frame from the video" : "The academy logo";

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-display text-2xl text-char-900">Owner welcome video</h2>
          <p className="mt-0.5 text-sm text-muted">
            {video.kind === "none" ? "No video yet" : `Last changed ${formatDateTime(video.updated_at)}`}
          </p>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <WelcomeVideo key={video.updated_at} video={video} />
          <p className="mt-2.5 text-xs text-muted">This is exactly what new employees see on their first page.</p>
        </div>

        <div className="space-y-5">
          <Chips
            label="Video source"
            value={source}
            onChange={(v) => {
              setSource(v);
              setError(null);
            }}
            options={[
              { value: "upload", label: "Upload a file" },
              { value: "link", label: "Use a link" },
            ]}
          />

          {source === "upload" ? (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-muted">
                MP4 works best (MOV and WebM also play). Up to 50 MB. For a longer video, upload it to YouTube or Vimeo
                as <strong className="text-char-800">unlisted</strong> and use a link instead.
              </p>
              <input
                ref={videoInput}
                type="file"
                accept={VIDEO_TYPES.join(",")}
                className="sr-only"
                aria-label="Choose a video file"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void uploadVideo(f);
                }}
              />
              <Button variant="primary" loading={busy === "video"} disabled={!!busy} onClick={() => videoInput.current?.click()}>
                <Upload className="size-4" aria-hidden />
                {video.kind === "upload" ? "Replace video" : "Upload video"}
              </Button>
              {busy === "video" && <p className="text-xs text-muted">Uploading… a big file can take a minute. Keep this page open.</p>}
            </div>
          ) : (
            <form onSubmit={saveLink} className="space-y-3">
              <Field
                label="YouTube, Vimeo or Loom link"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://youtu.be/…"
                inputMode="url"
                autoComplete="off"
                hint="Unlisted videos work, so the public can't find it by searching."
              />
              <Button type="submit" variant="primary" loading={busy === "link"} disabled={!!busy || !link.trim()}>
                <Link2 className="size-4" aria-hidden /> Save link
              </Button>
            </form>
          )}

          <div className="border-t border-line pt-5">
            <p className="text-sm font-semibold text-char-900">Thumbnail</p>
            <p className="mt-0.5 text-sm text-muted">Shown before they press play. Now using: {thumbSource}.</p>
            <input
              ref={thumbInput}
              type="file"
              accept={IMAGE_TYPES.join(",")}
              className="sr-only"
              aria-label="Choose a thumbnail image"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void setThumbnail(f);
              }}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" loading={busy === "thumb"} disabled={!!busy} onClick={() => thumbInput.current?.click()}>
                <ImagePlus className="size-4" aria-hidden /> {video.poster_path ? "Replace thumbnail" : "Upload thumbnail"}
              </Button>
              {video.poster_path && (
                <Button variant="ghost" size="sm" loading={busy === "remove-thumb"} disabled={!!busy} onClick={() => void setThumbnail(null)}>
                  Remove thumbnail
                </Button>
              )}
            </div>
          </div>

          {video.kind !== "none" && (
            <div className="border-t border-line pt-5">
              <Button variant="danger" size="sm" disabled={!!busy} onClick={() => setConfirmRemove(true)}>
                <Trash2 className="size-4" aria-hidden /> Remove video
              </Button>
            </div>
          )}

          {error && <Alert tone="error">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}
        </div>
      </div>

      <ConfirmDialog
        open={confirmRemove}
        title="Remove the welcome video?"
        body={<p>New employees will see a note that the video is on its way, and can still continue to their introduction.</p>}
        confirmLabel="Remove video"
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
          <h2 className="font-display text-2xl text-char-900">Personal introductions</h2>
          <p className="mt-0.5 text-sm text-muted">
            {employees.length ? `${done} of ${employees.length} employees finished onboarding` : "Nobody has joined yet"}
          </p>
        </div>
      </div>
      {employees.length === 0 ? (
        <EmptyState icon={<Users className="size-7" />} title="No employees yet">
          Once someone accepts their invitation, you can read their introduction here.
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
                    {e.completed_at ? `Completed ${formatDate(e.completed_at)}` : e.email}
                    {e.account_status === "deactivated" && " · Deactivated"}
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
  const { data, error, loading, setData } = useLoad(fetchOnboardingOverview);

  return (
    <div className="fade-in space-y-6">
      <PageHeader
        title="Onboarding"
        subtitle="What new employees see the first time they sign in: your welcome video, then a short personal introduction. Training unlocks once they finish."
      />
      {loading && !data ? (
        <Spinner label="Loading onboarding" />
      ) : error ? (
        <Alert tone="error">{error}</Alert>
      ) : data ? (
        <>
          <VideoManager video={data.video} onChange={(video) => setData({ ...data, video })} />
          <Introductions employees={data.employees} />
        </>
      ) : (
        <EmptyState icon={<Video className="size-7" />} title="Nothing to show" />
      )}
    </div>
  );
}
