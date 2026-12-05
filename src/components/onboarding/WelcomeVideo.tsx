import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import logoUrl from "../../assets/furniture-source-logo.png";
import { parseVideoLink, signedMediaUrl, type VideoSettings } from "../../lib/onboarding";
import { cx } from "../ui";

function PlayButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group absolute inset-0 grid place-items-center bg-char-950/25 transition-colors hover:bg-char-950/35"
    >
      <span className="grid size-[76px] place-items-center rounded-full bg-white/95 shadow-lg ring-4 ring-white/30 transition-transform group-hover:scale-105 sm:size-24">
        <Play className="ml-1.5 size-8 fill-teal-700 text-teal-700 sm:size-10" aria-hidden />
      </span>
      <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-[2px] bg-char-950/60 px-3 py-1.5 text-xs font-semibold tracking-[0.14em] whitespace-nowrap text-white uppercase">
        {label}
      </span>
    </button>
  );
}

/** Branded stand-in shown when there's no video (or no thumbnail) yet. */
function Placeholder({ message }: { message?: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-sand-100 px-6 text-center">
      <img src={logoUrl} alt="" className="h-16 w-auto opacity-90 sm:h-24" />
      {message && <p className="max-w-sm text-sm leading-relaxed text-char-700">{message}</p>}
    </div>
  );
}

/**
 * The owner's welcome video in a 16:9 frame: a thumbnail with a centred play button, then the full player
 * (play, pause, volume and full screen). Works with an uploaded file or a YouTube, Vimeo or Loom link.
 */
export function WelcomeVideo({ video, className }: { video: VideoSettings; className?: string }) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [started, setStarted] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const link = video.kind === "embed" && video.embed_url ? parseVideoLink(video.embed_url) : null;

  useEffect(() => {
    let live = true;
    setStarted(false);
    setLoadError(false);
    setVideoUrl(null);
    setPosterUrl(null);
    (async () => {
      try {
        const [v, p] = await Promise.all([
          video.kind === "upload" && video.video_path ? signedMediaUrl(video.video_path) : Promise.resolve(null),
          video.poster_path ? signedMediaUrl(video.poster_path) : Promise.resolve(null),
        ]);
        if (live) {
          setVideoUrl(v);
          setPosterUrl(p);
        }
      } catch {
        if (live) setLoadError(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [video.kind, video.video_path, video.poster_path, video.embed_url]);

  const frame = cx(
    "relative aspect-video w-full overflow-hidden rounded-[3px] bg-char-950 shadow-[0_18px_40px_-18px_rgb(0_61_71/0.45)] ring-1 ring-char-900/10",
    className,
  );

  if (video.kind === "none" || (video.kind === "embed" && !link)) {
    return (
      <div className={frame}>
        <Placeholder message="The owner's welcome video is on its way. You can keep going, and you'll be able to watch it here once it's added." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={frame}>
        <Placeholder message="The video couldn't load right now. Check your connection and refresh the page." />
      </div>
    );
  }

  if (video.kind === "embed" && link) {
    const thumb = posterUrl ?? link.thumbnail;
    return (
      <div className={frame}>
        {started ? (
          <iframe
            src={link.src}
            title="A personal welcome from our owner"
            className="absolute inset-0 size-full"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
          />
        ) : (
          <>
            {thumb ? <img src={thumb} alt="" className="absolute inset-0 size-full object-cover" /> : <Placeholder />}
            <PlayButton onClick={() => setStarted(true)} label="Play welcome video" />
          </>
        )}
      </div>
    );
  }

  return (
    <div className={frame}>
      {videoUrl ? (
        <video
          ref={player}
          // Without a thumbnail, show a frame from the first second instead of a black box.
          src={posterUrl ? videoUrl : `${videoUrl}#t=0.5`}
          poster={posterUrl ?? undefined}
          controls={started}
          playsInline
          preload="metadata"
          className="absolute inset-0 size-full bg-char-950 object-contain"
          onPlay={() => setStarted(true)}
        >
          Your browser can't play this video.
        </video>
      ) : (
        <Placeholder />
      )}
      {videoUrl && !started && (
        <PlayButton
          onClick={() => {
            setStarted(true);
            void player.current?.play().catch(() => undefined);
          }}
          label="Play welcome video"
        />
      )}
    </div>
  );
}
