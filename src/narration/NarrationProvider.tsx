import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { MiniPlayer } from "./MiniPlayer";
import {
  deviceVoice,
  loadSettings,
  rangeFor,
  rankedVoices,
  readBlocks,
  saveSettings,
  voicesReady,
  type Block,
  type Engine,
  type NarrationMode,
  type NarrationSettings,
} from "./speech";
import { t, useLanguage } from "../i18n";

export type NarrationStatus = "idle" | "playing" | "paused" | "done";

export type NarrationState = {
  status: NarrationStatus;
  /** Which <Narrated> area is being read (null when nothing is). */
  activeId: string | null;
  title: string;
  block: number;
  blocks: number;
  error: string | null;
  settings: NarrationSettings;
  voices: { uri: string; name: string }[];
  supported: boolean;
};

type Controls = {
  start: (id: string, root: HTMLElement, title: string, mode?: Exclude<NarrationMode, "read">) => void;
  pause: () => void;
  resume: () => void;
  replay: () => void;
  stop: () => void;
  skip: (by: 1 | -1) => void;
  setMode: (mode: NarrationMode) => void;
  setRate: (rate: number) => void;
  setVolume: (volume: number) => void;
  setVoice: (voice: string | null) => void;
  /** Stops reading if this area is the one being read (when it leaves the page). */
  release: (id: string) => void;
};

const Ctx = createContext<(NarrationState & Controls) | null>(null);

export function useNarration() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useNarration needs <NarrationProvider>");
  return ctx;
}

const HIGHLIGHT = "narration-sentence";
type HighlightRegistry = {
  set: (name: string, h: unknown) => void;
  delete: (name: string) => void;
};
const highlights = () => (globalThis.CSS as unknown as { highlights?: HighlightRegistry } | undefined)?.highlights;
const HighlightCtor = (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;

/**
 * One narrator for the whole academy: reads a learning page aloud, sentence by sentence, highlighting the paragraph
 * (and, where the browser can, the sentence) being read. Only one page plays at a time.
 */
export function NarrationProvider({ children, engine = deviceVoice }: { children: ReactNode; engine?: Engine }) {
  const [settings, setSettings] = useState<NarrationSettings>(loadSettings);
  const [status, setStatus] = useState<NarrationStatus>("idle");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [pos, setPos] = useState({ block: 0, blocks: 0 });
  const [error, setError] = useState<string | null>(null);
  const [voices, setVoices] = useState<{ uri: string; name: string }[]>([]);
  const supported = engine.available();
  const language = useLanguage();
  const languageRef = useRef(language);
  languageRef.current = language;

  const blocks = useRef<Block[]>([]);
  const root = useRef<HTMLElement | null>(null);
  const at = useRef({ block: 0, sentence: 0 });
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const statusRef = useRef(status);
  statusRef.current = status;
  const activeRef = useRef(activeId);
  activeRef.current = activeId;

  useEffect(() => {
    if (!supported) return;
    const refresh = () =>
      setVoices(
        rankedVoices(language)
          .slice(0, 14)
          .map((v) => ({ uri: v.voiceURI, name: `${v.name} (${v.lang})` })),
      );
    refresh();
    void voicesReady().then(refresh);
    window.speechSynthesis.addEventListener("voiceschanged", refresh);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", refresh);
  }, [supported, language]);

  const updateSettings = useCallback((patch: Partial<NarrationSettings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const clearMarks = useCallback(() => {
    root.current?.querySelectorAll("[data-narrating]").forEach((el) => el.removeAttribute("data-narrating"));
    root.current?.removeAttribute("data-narration");
    highlights()?.delete(HIGHLIGHT);
  }, []);

  const mark = useCallback((b: number, s: number) => {
    const block = blocks.current[b];
    if (!block || !root.current) return;
    const changed = !block.el.hasAttribute("data-narrating");
    root.current.querySelectorAll("[data-narrating]").forEach((el) => {
      if (el !== block.el) el.removeAttribute("data-narrating");
    });
    block.el.setAttribute("data-narrating", "true");
    root.current.setAttribute("data-narration", settingsRef.current.mode === "listen" ? "listen" : "both");
    const sentence = block.sentences[s];
    const reg = highlights();
    if (reg && HighlightCtor && sentence) {
      const range = rangeFor(block, sentence.start, sentence.end);
      if (range) reg.set(HIGHLIGHT, new HighlightCtor(range));
    }
    if (changed) {
      const rect = block.el.getBoundingClientRect();
      const offscreen = rect.top < 80 || rect.bottom > window.innerHeight - 140;
      if (settingsRef.current.mode === "listen" || offscreen) {
        block.el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, []);

  const speakFrom = useCallback(
    (b: number, s: number) => {
      const block = blocks.current[b];
      if (!block) {
        engine.cancel();
        clearMarks();
        at.current = { block: 0, sentence: 0 };
        setStatus("done");
        return;
      }
      if (s >= block.sentences.length) {
        speakFrom(b + 1, 0);
        return;
      }
      at.current = { block: b, sentence: s };
      setPos({ block: b, blocks: blocks.current.length });
      setStatus("playing");
      setError(null);
      mark(b, s);
      const { rate, volume, voices: chosen } = settingsRef.current;
      const lang = languageRef.current;
      engine.speak(
        block.sentences[s].speech,
        { rate, volume, voice: chosen[lang], language: lang },
        () => {
          if (statusRef.current === "playing") speakFrom(b, s + 1);
        },
        (problem) => {
          setError(
            problem === "blocked"
              ? t("Tap play to start listening.")
              : t("The voice stopped unexpectedly. Press play to continue."),
          );
          setStatus("paused");
        },
      );
    },
    [clearMarks, engine, mark],
  );

  const start: Controls["start"] = useCallback(
    (id, el, pageTitle, mode) => {
      if (!supported) {
        setError(t("Listening isn't available in this browser. Try Chrome, Edge or Safari."));
        return;
      }
      engine.cancel();
      if (root.current && root.current !== el) clearMarks();
      root.current = el;
      blocks.current = readBlocks(el, languageRef.current);
      setActiveId(id);
      setTitle(pageTitle);
      if (mode) updateSettings({ mode });
      else if (settingsRef.current.mode === "read") updateSettings({ mode: "both" });
      if (!blocks.current.length) {
        setError(t("There's nothing to read on this page yet."));
        setStatus("idle");
        return;
      }
      void voicesReady().then(() => {
        // A Spanish page needs a Spanish voice: without one the device would read it with an English accent.
        if (languageRef.current === "es" && !rankedVoices("es").length) {
          setTitle(pageTitle);
          setError(t("This device doesn't have a Spanish voice. Add one in your device's settings (Language or Speech), or switch to English."));
          setStatus("paused");
          return;
        }
        speakFrom(0, 0);
      });
    },
    [clearMarks, engine, speakFrom, supported, updateSettings],
  );

  const pause = useCallback(() => {
    if (statusRef.current !== "playing") return;
    statusRef.current = "paused";
    engine.cancel();
    setStatus("paused");
  }, [engine]);

  const resume = useCallback(() => {
    if (!root.current) return;
    // The page may have changed (a section opened or closed): read it again, keeping the place.
    const fresh = readBlocks(root.current, languageRef.current);
    if (fresh.length) blocks.current = fresh;
    const { block, sentence } = statusRef.current === "done" ? { block: 0, sentence: 0 } : at.current;
    speakFrom(Math.min(block, blocks.current.length - 1), sentence);
  }, [speakFrom]);

  const stop = useCallback(() => {
    statusRef.current = "idle";
    engine.cancel();
    clearMarks();
    setStatus("idle");
    setActiveId(null);
    setError(null);
    at.current = { block: 0, sentence: 0 };
  }, [clearMarks, engine]);

  const replay = useCallback(() => {
    engine.cancel();
    speakFrom(0, 0);
  }, [engine, speakFrom]);

  const skip = useCallback(
    (by: 1 | -1) => {
      engine.cancel();
      const target = Math.max(0, Math.min(blocks.current.length - 1, at.current.block + by));
      speakFrom(target, 0);
    },
    [engine, speakFrom],
  );

  // Changing speed, volume or voice applies from the start of the current sentence.
  const restartSentence = useCallback(() => {
    if (statusRef.current !== "playing") return;
    engine.cancel();
    window.setTimeout(() => speakFrom(at.current.block, at.current.sentence), 0);
  }, [engine, speakFrom]);

  const setMode = useCallback(
    (mode: NarrationMode) => {
      updateSettings({ mode });
      if (mode === "read") {
        stop();
        return;
      }
      root.current?.setAttribute("data-narration", mode === "listen" ? "listen" : "both");
      if (mode === "listen") {
        const el = blocks.current[at.current.block]?.el;
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    },
    [stop, updateSettings],
  );

  const release = useCallback(
    (id: string) => {
      if (activeRef.current === id) stop();
    },
    [stop],
  );

  // Leaving the page stops the narrator.
  const { pathname } = useLocation();
  useEffect(() => {
    stop();
  }, [pathname, stop]);

  // Keep the end of the page clear of the player while it's open.
  useEffect(() => {
    const open = status !== "idle";
    document.body.toggleAttribute("data-narration-open", open);
    return () => document.body.removeAttribute("data-narration-open");
  }, [status]);

  useEffect(() => () => engine.cancel(), [engine]);

  const value = useMemo(
    () => ({
      status,
      activeId,
      title,
      block: pos.block,
      blocks: pos.blocks,
      error,
      settings,
      voices,
      supported,
      start,
      pause,
      resume,
      replay,
      stop,
      skip,
      setMode,
      setRate: (rate: number) => {
        updateSettings({ rate });
        restartSentence();
      },
      setVolume: (volume: number) => {
        updateSettings({ volume });
        restartSentence();
      },
      setVoice: (voice: string | null) => {
        // Each language remembers its own voice.
        updateSettings({ voices: { ...settingsRef.current.voices, [languageRef.current]: voice } });
        restartSentence();
      },
      release,
    }),
    [
      status,
      activeId,
      title,
      pos,
      error,
      settings,
      voices,
      supported,
      start,
      pause,
      resume,
      replay,
      stop,
      skip,
      setMode,
      updateSettings,
      restartSentence,
      release,
    ],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <MiniPlayer />
    </Ctx.Provider>
  );
}
