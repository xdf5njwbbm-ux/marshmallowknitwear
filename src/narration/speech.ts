// Narration: turns the text on a learning page into spoken sentences, and speaks them with the most natural voice the
// device offers. Everything a voice needs goes through the Engine below, so a studio voice (pre-generated audio) can
// replace the device voice later without touching the pages.

export type NarrationMode = "read" | "listen" | "both";

export type NarrationSettings = {
  mode: NarrationMode;
  rate: number;
  volume: number;
  /** The chosen device voice (its voiceURI), or null for the best one available. */
  voice: string | null;
};

export const RATES = [0.75, 0.9, 1, 1.15, 1.3, 1.5];

const STORE_KEY = "fs-narration";
const DEFAULTS: NarrationSettings = {
  mode: "read",
  rate: 1,
  volume: 1,
  voice: null,
};

export function loadSettings(): NarrationSettings {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<NarrationSettings>) : {};
    return {
      mode: saved.mode === "listen" || saved.mode === "both" ? saved.mode : "read",
      rate: typeof saved.rate === "number" && saved.rate >= 0.5 && saved.rate <= 2 ? saved.rate : 1,
      volume: typeof saved.volume === "number" && saved.volume >= 0 && saved.volume <= 1 ? saved.volume : 1,
      voice: typeof saved.voice === "string" ? saved.voice : null,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(s: NarrationSettings) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    // Private browsing or storage turned off: the choice lasts until the page closes.
  }
}

// ---------------------------------------------------------------------------
// Voices
// ---------------------------------------------------------------------------

export const speechSupported = () =>
  typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

/** Higher is more natural-sounding. Neural ("Natural", "Online", "Premium", "Enhanced") voices first. */
function voiceScore(v: SpeechSynthesisVoice) {
  const name = v.name.toLowerCase();
  const lang = v.lang.toLowerCase().replace("_", "-");
  if (!lang.startsWith("en")) return -1;
  let score = 0;
  if (lang === "en-us") score += 30;
  else if (lang === "en-gb" || lang === "en-ca" || lang === "en-au") score += 15;
  if (/natural|neural/.test(name)) score += 60;
  if (/premium/.test(name)) score += 55;
  if (/enhanced/.test(name)) score += 45;
  if (/online/.test(name)) score += 20;
  if (/^google us english$/.test(name)) score += 35;
  if (/google/.test(name)) score += 10;
  // Warm, clear voices that ship with Apple and Microsoft devices.
  if (/\b(ava|allison|samantha|zoe|evan|nathan|aria|jenny|guy|emma|brian|andrew|ava multilingual)\b/.test(name))
    score += 18;
  // Novelty and robotic voices.
  if (
    /(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eloquence|espeak)/.test(
      name,
    )
  )
    score -= 80;
  if (v.default) score += 2;
  return score;
}

export function rankedVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => voiceScore(v) >= 0)
    .sort((a, b) => voiceScore(b) - voiceScore(a) || a.name.localeCompare(b.name));
}

export function pickVoice(preferred: string | null): SpeechSynthesisVoice | null {
  const voices = rankedVoices();
  return voices.find((v) => v.voiceURI === preferred) ?? voices[0] ?? null;
}

/** Device voices load in the background; resolves once they're known (or after a short wait). */
export function voicesReady(): Promise<void> {
  if (!speechSupported() || window.speechSynthesis.getVoices().length) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      window.speechSynthesis.removeEventListener("voiceschanged", done);
      resolve();
    };
    window.speechSynthesis.addEventListener("voiceschanged", done);
    window.setTimeout(done, 1500);
  });
}

// ---------------------------------------------------------------------------
// Engine: the device's voice
// ---------------------------------------------------------------------------

export type SpeakOptions = {
  rate: number;
  volume: number;
  voice: string | null;
};

export type Engine = {
  available: () => boolean;
  /** Speaks one sentence. onEnd fires when it finishes on its own (not when cancelled). */
  speak: (text: string, opts: SpeakOptions, onEnd: () => void, onError: (message: string) => void) => void;
  cancel: () => void;
};

let generation = 0;

export const deviceVoice: Engine = {
  available: speechSupported,
  speak(text, opts, onEnd, onError) {
    const synth = window.speechSynthesis;
    const mine = ++generation;
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(opts.voice);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = "en-US";
    }
    u.rate = opts.rate;
    u.volume = opts.volume;
    u.pitch = 1;
    u.onend = () => {
      if (mine === generation) onEnd();
    };
    u.onerror = (e) => {
      if (mine !== generation || e.error === "interrupted" || e.error === "canceled") return;
      onError(
        e.error === "not-allowed"
          ? "Tap play to start listening."
          : "The voice stopped unexpectedly. Press play to continue.",
      );
    };
    // Some browsers stay paused after an earlier pause; make sure speech can start.
    if (synth.paused) synth.resume();
    synth.speak(u);
  },
  cancel() {
    generation++;
    if (speechSupported()) window.speechSynthesis.cancel();
  },
};

// ---------------------------------------------------------------------------
// Reading the page
// ---------------------------------------------------------------------------

const BLOCK_SELECTOR =
  "h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption, caption, tr, dt, dd, label, legend, [data-narrate-block]";
// Loose text (not in a paragraph or heading) is read as part of its nearest box.
const BOX_SELECTOR = "div, section, article, aside, header, footer, figure";
const CELL_SELECTOR = "td, th, dt, dd";
const SKIP_SELECTOR =
  '[data-narrate="skip"], .sr-only, [aria-hidden="true"], [hidden], button, nav, svg, script, style, input, select, textarea, video, audio';

type NodeSpan = { node: Text; start: number; end: number };

export type Sentence = { start: number; end: number; speech: string };

export type Block = {
  el: HTMLElement;
  text: string;
  nodes: NodeSpan[];
  sentences: Sentence[];
};

const visible = (el: Element) => {
  const html = el as HTMLElement & { checkVisibility?: () => boolean };
  if (typeof html.checkVisibility === "function") return html.checkVisibility();
  return html.getClientRects().length > 0;
};

/** Everything a reader sees in `root`, as blocks (paragraphs, headings, list items, table rows) in reading order. */
export function readBlocks(root: HTMLElement): Block[] {
  const blocks = new Map<HTMLElement, Block>();
  const order: Block[] = [];
  const lastCell = new Map<HTMLElement, Element | null>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n as Text;
    const value = text.data;
    if (!value.trim()) {
      // Keep single spaces between inline elements.
      const block = text.parentElement?.closest(BLOCK_SELECTOR) as HTMLElement | null;
      const b = block && blocks.get(block);
      if (b && !b.text.endsWith(" ")) {
        b.nodes.push({
          node: text,
          start: b.text.length,
          end: b.text.length + 1,
        });
        b.text += " ";
      }
      continue;
    }
    const parent = text.parentElement;
    if (!parent || parent.closest(SKIP_SELECTOR) || !visible(parent)) continue;
    const inBlock = parent.closest(BLOCK_SELECTOR) as HTMLElement | null;
    const inBox = parent.closest(BOX_SELECTOR) as HTMLElement | null;
    const el = inBlock && root.contains(inBlock) ? inBlock : inBox && root.contains(inBox) ? inBox : root;
    let b = blocks.get(el);
    if (!b) {
      b = { el, text: "", nodes: [], sentences: [] };
      blocks.set(el, b);
      order.push(b);
    }
    // Separate table cells and definition terms so "Width" and "42 inches" don't run together.
    const cell = parent.closest(CELL_SELECTOR);
    const prevCell = lastCell.get(el);
    if (b.text && cell !== prevCell && cell && el.contains(cell)) {
      b.text = b.text.replace(/\s*$/, ", ");
    }
    lastCell.set(el, cell && el.contains(cell) ? cell : null);
    b.nodes.push({
      node: text,
      start: b.text.length,
      end: b.text.length + value.length,
    });
    b.text += value;
  }
  return order.map((b) => ({ ...b, sentences: splitSentences(b.text) })).filter((b) => b.sentences.length > 0);
}

const MAX_SENTENCE = 240;

function splitSentences(text: string): Sentence[] {
  const spans: { start: number; end: number }[] = [];
  const Segmenter = (Intl as unknown as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (Segmenter) {
    for (const s of new Segmenter("en", { granularity: "sentence" }).segment(text)) {
      spans.push({ start: s.index, end: s.index + s.segment.length });
    }
  } else {
    const re = /[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g;
    for (let m = re.exec(text); m; m = re.exec(text)) spans.push({ start: m.index, end: m.index + m[0].length });
  }
  // Long sentences break at a comma or semicolon so the voice keeps natural pauses (and some browsers cut off
  // anything much longer).
  const out: Sentence[] = [];
  for (const span of spans) {
    let { start } = span;
    while (span.end - start > MAX_SENTENCE) {
      const chunk = text.slice(start, start + MAX_SENTENCE);
      const cut = Math.max(
        chunk.lastIndexOf(", "),
        chunk.lastIndexOf("; "),
        chunk.lastIndexOf(": "),
        chunk.lastIndexOf(" ("),
      );
      const at = cut > 60 ? start + cut + 1 : start + chunk.lastIndexOf(" ");
      if (at <= start) break;
      out.push({ start, end: at, speech: toSpeech(text.slice(start, at)) });
      start = at;
    }
    out.push({
      start,
      end: span.end,
      speech: toSpeech(text.slice(start, span.end)),
    });
  }
  return out.filter((s) => /[a-z0-9]/i.test(s.speech));
}

const DIRECTIONS: Record<string, string> = {
  W: "wide",
  D: "deep",
  H: "high",
  L: "long",
};

/** Rewrites written shorthand the way a presenter would say it. The meaning never changes. */
export function toSpeech(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/(\d+(?:\.\d+)?)\s*["”″]\s*([WDHL])\b/g, (_, n, d) => `${n} inches ${DIRECTIONS[d]}`)
    .replace(/(\d+(?:\.\d+)?)\s*["”″]\s*[x×]\s*/g, "$1 inches by ")
    .replace(/(\d+(?:\.\d+)?)\s*["”″](?=\s+[A-Za-z])/g, "$1-inch")
    .replace(/(\d+(?:\.\d+)?)\s*["”″](?=[\s,.;)]|$)/g, "$1 inches")
    .replace(/(\d+(?:\.\d+)?)\s*['’′](?=[\s,.;)]|$)/g, "$1 feet")
    .replace(/(\d)\s*[x×]\s*(\d)/g, "$1 by $2")
    .replace(/(inches (?:wide|deep|high|long)|inches)\s+[x×]\s+/g, "$1 by ")
    .replace(/(\d+(?:\.\d+)?)\s*lbs?\b/gi, "$1 pounds")
    .replace(/(\d+(?:\.\d+)?)\s*°/g, "$1 degrees")
    .replace(/\bw\/\s?/gi, "with ")
    .replace(/\be\.g\.,?/gi, "for example,")
    .replace(/\bi\.e\.,?/gi, "that is,")
    .replace(/\bvs\.?(?=\s)/gi, "versus")
    .replace(/\s&\s/g, " and ")
    .replace(/[·•|]/g, ",")
    .replace(/\s*[→⟶]\s*/g, " to ")
    .replace(/[*_#`>]+/g, "")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/,\s*,/g, ",")
    .trim();
}

/** A text Range for part of a block, for highlighting the sentence being read. */
export function rangeFor(block: Block, start: number, end: number): Range | null {
  const first = block.nodes.find((s) => s.end > start);
  const last = [...block.nodes].reverse().find((s) => s.start < end);
  if (!first || !last) return null;
  const range = document.createRange();
  try {
    range.setStart(first.node, Math.max(0, Math.min(first.node.length, start - first.start)));
    range.setEnd(last.node, Math.max(0, Math.min(last.node.length, end - last.start)));
  } catch {
    return null;
  }
  return range;
}
