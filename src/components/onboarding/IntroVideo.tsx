import { Lock, Maximize, Minimize, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import logoUrl from "../../assets/furniture-source-logo.png";
import { saveVideoProgress, signedMediaUrl, type VideoProgress, type VideoSettings } from "../../lib/onboarding";
import { cx } from "../ui";
import { t } from "../../i18n";

const REPORT_EVERY_MS = 5000;

const clock = (s: number) => {
  const t = Math.max(0, Math.floor(Number.isFinite(s) ? s : 0));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = String(t % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

/** Branded stand-in shown when there's no video yet, or it can't load. */
function Placeholder({ message }: { message?: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-sand-100 px-6 text-center">
      <img src={logoUrl} alt="" className="h-16 w-auto opacity-90 sm:h-24" />
      {message && <p className="max-w-sm text-sm leading-relaxed text-char-700">{message}</p>}
    </div>
  );
}

function useSignedUrls(video: VideoSettings) {
  const [urls, setUrls] = useState<{ video: string | null; poster: string | null; error: boolean }>({
    video: null,
    poster: null,
    error: false,
  });
  useEffect(() => {
    let live = true;
    setUrls({ video: null, poster: null, error: false });
    (async () => {
      try {
        const [v, p] = await Promise.all([
          video.kind === "upload" && video.video_path ? signedMediaUrl(video.video_path) : Promise.resolve(null),
          video.poster_path ? signedMediaUrl(video.poster_path) : Promise.resolve(null),
        ]);
        if (live) setUrls({ video: v, poster: p, error: false });
      } catch {
        if (live) setUrls({ video: null, poster: null, error: true });
      }
    })();
    return () => {
      live = false;
    };
  }, [video.kind, video.video_path, video.poster_path]);
  return urls;
}

const frameClass = (className?: string) =>
  cx(
    "relative aspect-video w-full overflow-hidden rounded-[3px] bg-char-950 shadow-[0_24px_60px_-24px_rgb(0_61_71/0.55)] ring-1 ring-char-900/10",
    className,
  );

/**
 * The Introduction video in a 16:9 frame.
 *
 * mode="required": the employee must watch all of it. There's no scrubber: the player resumes from the furthest point
 * saved on the server, any attempt to jump ahead (including from the phone's own full-screen player) snaps back, the
 * speed stays at 1x, and progress is reported every few seconds. The server only counts progress made at playback
 * speed and decides when the video is complete, so the NEXT button can't be unlocked from the browser.
 *
 * mode="free": a normal player with all controls, for an employee rewatching after finishing, or the administrator.
 */
export function IntroVideo({
  video,
  mode,
  progress,
  onProgress,
  className,
}: {
  video: VideoSettings;
  mode: "required" | "free";
  progress?: VideoProgress | null;
  onProgress?: (p: VideoProgress) => void;
  className?: string;
}) {
  const urls = useSignedUrls(video);

  if (video.kind === "none") {
    return (
      <div className={frameClass(className)}>
        <Placeholder message={t("The welcome video is on its way. You'll be able to watch it here once it's added.")} />
      </div>
    );
  }
  if (urls.error) {
    return (
      <div className={frameClass(className)}>
        <Placeholder message={t("The video couldn't load right now. Check your connection and refresh the page.")} />
      </div>
    );
  }
  if (!urls.video) {
    return (
      <div className={frameClass(className)}>
        <Placeholder />
      </div>
    );
  }
  if (mode === "free") {
    return (
      <div className={frameClass(className)}>
        <video
          src={urls.poster ? urls.video : `${urls.video}#t=0.5`}
          poster={urls.poster ?? undefined}
          controls
          playsInline
          preload="metadata"
          className="absolute inset-0 size-full bg-char-950 object-contain"
        >
          {t("Your browser can't play this video.")}
        </video>
      </div>
    );
  }
  return (
    <RequiredPlayer
      src={urls.video}
      poster={urls.poster}
      knownDuration={video.duration}
      progress={progress ?? null}
      onProgress={onProgress}
      className={className}
    />
  );
}

function RequiredPlayer({
  src,
  poster,
  knownDuration,
  progress,
  onProgress,
  className,
}: {
  src: string;
  poster: string | null;
  knownDuration: number | null;
  progress: VideoProgress | null;
  onProgress?: (p: VideoProgress) => void;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const furthest = useRef(progress?.furthest ?? 0);
  const lastReport = useRef(0);
  const reporting = useRef(false);
  const completedRef = useRef(Boolean(progress?.completed));
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(progress?.furthest ?? 0);
  const [duration, setDuration] = useState<number>(knownDuration ?? progress?.duration ?? 0);
  const [watched, setWatched] = useState(progress?.furthest ?? 0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [connection, setConnection] = useState(false);

  const report = useCallback(async (force = false) => {
    const v = player.current;
    if (!v || completedRef.current || reporting.current) return;
    if (!force && Date.now() - lastReport.current < REPORT_EVERY_MS) return;
    reporting.current = true;
    lastReport.current = Date.now();
    try {
      const atEnd = v.ended || (v.duration > 0 && v.currentTime >= v.duration - 0.25);
      const position = atEnd ? v.duration : Math.min(v.currentTime, furthest.current);
      const result = await saveVideoProgress(position, Number.isFinite(v.duration) ? v.duration : null);
      setConnection(false);
      completedRef.current = result.completed;
      // The server's count wins: never let the player get ahead of what's been saved by more than a moment.
      furthest.current = Math.max(furthest.current, result.furthest);
      onProgressRef.current?.(result);
    } catch {
      setConnection(true);
    } finally {
      reporting.current = false;
    }
  }, []);

  // Report while playing, and when the page is hidden or closed.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (player.current && !player.current.paused) void report();
    }, 1000);
    const onHide = () => void report(true);
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [report]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const play = () => {
    const v = player.current;
    if (!v) return;
    setStarted(true);
    void v.play().catch(() => setNotice(t("Tap play to start the video.")));
  };

  const toggle = () => {
    const v = player.current;
    if (!v) return;
    if (v.paused || v.ended) play();
    else v.pause();
  };

  const restart = () => {
    const v = player.current;
    if (!v) return;
    v.currentTime = 0;
    play();
  };

  const toggleFullscreen = async () => {
    const v = player.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (frame.current?.requestFullscreen) await frame.current.requestFullscreen();
      else v?.webkitEnterFullscreen?.(); // iPhone: the system player (jumping ahead still snaps back)
    } catch {
      v?.webkitEnterFullscreen?.();
    }
  };

  const pct = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;
  const watchedPct = duration > 0 ? Math.min(100, (watched / duration) * 100) : 0;

  return (
    <div
      ref={frame}
      className={cx(frameClass(className), "group/player select-none", fullscreen && "rounded-none")}
      onContextMenu={(e) => e.preventDefault()}
    >
      <video
        ref={player}
        src={poster ? src : `${src}#t=0.5`}
        poster={poster ?? undefined}
        playsInline
        preload="metadata"
        disablePictureInPicture
        controlsList="nodownload noplaybackrate noremoteplayback"
        className="absolute inset-0 size-full bg-char-950 object-contain"
        onClick={toggle}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          if (Number.isFinite(v.duration) && v.duration > 0) setDuration(knownDuration ?? v.duration);
          // Pick up where they left off.
          if (furthest.current > 1 && furthest.current < v.duration - 1) {
            v.currentTime = furthest.current;
            setNotice(t("Picking up where you left off at {time}.", { time: clock(furthest.current) }));
          }
        }}
        onPlay={() => {
          setStarted(true);
          setPlaying(true);
          setNotice(null);
          void report(true);
        }}
        onPause={() => {
          setPlaying(false);
          void report(true);
        }}
        onTimeUpdate={(e) => {
          // Seeks ahead are snapped back in onSeeking, so time reached while playing counts as watched.
          const v = e.currentTarget;
          if (!v.seeking) {
            furthest.current = Math.max(furthest.current, v.currentTime);
            setWatched(furthest.current);
          }
          setTime(v.currentTime);
        }}
        onSeeking={(e) => {
          const v = e.currentTarget;
          if (v.currentTime > furthest.current + 1) {
            v.currentTime = furthest.current;
            setNotice(t("Skipping ahead isn't available. Please watch the entire video to continue."));
          }
        }}
        onRateChange={(e) => {
          const v = e.currentTarget;
          if (v.playbackRate !== 1) v.playbackRate = 1;
          if (v.defaultPlaybackRate !== 1) v.defaultPlaybackRate = 1;
        }}
        onVolumeChange={(e) => {
          setVolume(e.currentTarget.volume);
          setMuted(e.currentTarget.muted);
        }}
        onEnded={() => {
          setPlaying(false);
          furthest.current = Math.max(furthest.current, player.current?.duration ?? 0);
          setWatched(furthest.current);
          void report(true).then(() => {
            // A slow connection can make the last report count a moment short: try once more.
            if (!completedRef.current) window.setTimeout(() => void report(true), 2500);
          });
        }}
      >
        {t("Your browser can't play this video.")}
      </video>

      {!started && (
        <button
          type="button"
          onClick={play}
          aria-label={t("Play the welcome video")}
          className="group absolute inset-0 grid place-items-center bg-char-950/30 transition-colors hover:bg-char-950/40"
        >
          <span className="grid size-[76px] place-items-center rounded-full bg-white/95 shadow-lg ring-4 ring-white/30 transition-transform group-hover:scale-105 sm:size-24">
            <Play className="ml-1.5 size-8 fill-teal-700 text-teal-700 sm:size-10" aria-hidden />
          </span>
          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-[2px] bg-char-950/65 px-3 py-1.5 text-xs font-semibold tracking-[0.14em] whitespace-nowrap text-white uppercase">
            {furthest.current > 1 ? t("Resume at {time}", { time: clock(furthest.current) }) : t("Play welcome video")}
          </span>
        </button>
      )}

      {notice && started && (
        <p
          role="status"
          className="absolute top-3 left-1/2 max-w-[90%] -translate-x-1/2 rounded-[3px] bg-char-950/75 px-3 py-1.5 text-center text-xs font-semibold text-white sm:text-sm"
        >
          {notice}
        </p>
      )}

      {started && (
        <div
          className={cx(
            "absolute inset-x-0 bottom-0 bg-gradient-to-t from-char-950/85 via-char-950/50 to-transparent px-3 pt-8 pb-2.5 transition-opacity sm:px-4",
            playing ? "opacity-0 group-hover/player:opacity-100 focus-within:opacity-100" : "opacity-100",
          )}
        >
          {/* Watched so far (gold) and the current spot (white). Not a scrubber: you can't jump ahead. */}
          <div
            role="progressbar"
            aria-label={t("Video progress")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
            className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/25"
          >
            <span className="absolute inset-y-0 left-0 bg-gold-400/60" style={{ width: `${watchedPct}%` }} />
            <span className="absolute inset-y-0 left-0 bg-white" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2 flex items-center gap-1 text-white sm:gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? t("Pause") : t("Play")}
              className="grid size-10 place-items-center rounded-[3px] hover:bg-white/15"
            >
              {playing ? <Pause className="size-5 fill-white" aria-hidden /> : <Play className="size-5 fill-white" aria-hidden />}
            </button>
            <button
              type="button"
              onClick={restart}
              aria-label={t("Watch from the beginning")}
              className="grid size-10 place-items-center rounded-[3px] hover:bg-white/15"
            >
              <RotateCcw className="size-5" aria-hidden />
            </button>
            <span className="px-1 text-xs font-semibold tabular-nums sm:text-sm">
              {clock(time)} / {clock(duration)}
            </span>
            <span className="flex-1" />
            <button
              type="button"
              onClick={() => {
                if (player.current) player.current.muted = !player.current.muted;
              }}
              aria-label={muted || volume === 0 ? t("Unmute") : t("Mute")}
              className="grid size-10 place-items-center rounded-[3px] hover:bg-white/15"
            >
              {muted || volume === 0 ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              aria-label={t("Volume")}
              onChange={(e) => {
                const v = player.current;
                if (!v) return;
                v.volume = Number(e.target.value);
                v.muted = v.volume === 0;
              }}
              className="hidden w-24 accent-gold-400 sm:block"
            />
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={fullscreen ? t("Exit full screen") : t("Full screen")}
              className="grid size-10 place-items-center rounded-[3px] hover:bg-white/15"
            >
              {fullscreen ? <Minimize className="size-5" aria-hidden /> : <Maximize className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
      )}

      {connection && (
        <p className="absolute top-3 right-3 flex items-center gap-1.5 rounded-[3px] bg-red-700/90 px-2.5 py-1 text-xs font-semibold text-white">
          <Lock className="size-3.5" aria-hidden /> {t("Progress not saved. Check your connection.")}
        </p>
      )}
    </div>
  );
}
