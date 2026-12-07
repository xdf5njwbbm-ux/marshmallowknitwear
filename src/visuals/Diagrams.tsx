import type { ReactNode } from "react";

// Labeled training diagrams, drawn in the academy's colors. Lessons use them with ![Label](diagram:name) and quiz
// questions with [[diagram:name]]. Every name here is listed in content/visuals/diagrams.json (checked by the tests).

const TEAL = "var(--color-teal-700)";
const TEAL_LIGHT = "var(--color-teal-100)";
const GOLD = "var(--color-gold-500)";
const GOLD_LIGHT = "var(--color-gold-100)";
const SAND = "var(--color-sand-200)";
const WOOD = "#b98a5c";
const WOOD_DARK = "#8a6240";
const INK = "var(--color-char-900)";
const MUTED = "var(--color-muted)";

function Svg({ w, h, title, children }: { w: number; h: number; title: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={title} className="h-auto w-full" fontFamily="Figtree Variable, sans-serif">
      <title>{title}</title>
      {children}
    </svg>
  );
}

function Label({ x, y, children, anchor = "middle", size = 13, weight = 600, fill = INK }: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  size?: number;
  weight?: number;
  fill?: string;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={fill}>
      {children}
    </text>
  );
}

/** A label with a leader line pointing at (px, py). */
function Callout({ x, y, px, py, text, anchor = "start" }: { x: number; y: number; px: number; py: number; text: string; anchor?: "start" | "end" }) {
  return (
    <g>
      <line x1={px} y1={py} x2={x} y2={y - 4} stroke={GOLD} strokeWidth={1.5} />
      <circle cx={px} cy={py} r={3.5} fill={GOLD} />
      <Label x={x + (anchor === "start" ? 4 : -4)} y={y} anchor={anchor} size={14} weight={700}>
        {text}
      </Label>
    </g>
  );
}

// ---------------------------------------------------------------------------
// Mattress sizes, to scale
// ---------------------------------------------------------------------------
const SIZES = [
  { name: "Twin", w: 38, l: 75 },
  { name: "Twin XL", w: 38, l: 80 },
  { name: "Full", w: 54, l: 75 },
  { name: "Queen", w: 60, l: 80 },
  { name: "King", w: 76, l: 80 },
  { name: "California king", w: 72, l: 84 },
];

function BedSizes({ quiz = false }: { quiz?: boolean }) {
  const s = 2.15; // pixels per inch
  const gap = 22;
  // In the quiz version the outlines are lettered and mixed up, so the answer isn't given away by order.
  const order = quiz ? [3, 5, 0, 4, 2, 1] : [0, 1, 2, 3, 4, 5];
  let x = 20;
  const items = order.map((i, k) => {
    const size = SIZES[i];
    const w = size.w * s;
    const h = size.l * s;
    const item = { ...size, x, w, h, letter: String.fromCharCode(65 + k) };
    x += w + gap;
    return item;
  });
  const width = x - gap + 20;
  const base = 84 * s + 34;
  return (
    <Svg w={width} h={base + (quiz ? 34 : 56)} title={quiz ? "Six mattress outlines drawn to scale, lettered A to F" : "Standard mattress sizes drawn to scale"}>
      {items.map((it) => (
        <g key={it.name}>
          <rect x={it.x} y={base - it.h} width={it.w} height={it.h} rx={6} fill={quiz ? SAND : TEAL_LIGHT} stroke={quiz ? WOOD_DARK : TEAL} strokeWidth={2} />
          <rect x={it.x + 6} y={base - it.h + 6} width={it.w / 2 - 9} height={14} rx={4} fill="#fff" opacity={0.9} />
          <rect x={it.x + it.w / 2 + 3} y={base - it.h + 6} width={it.w / 2 - 9} height={14} rx={4} fill="#fff" opacity={0.9} />
          {quiz ? (
            <Label x={it.x + it.w / 2} y={base + 24} size={18} weight={800}>
              {it.letter}
            </Label>
          ) : (
            <>
              <Label x={it.x + it.w / 2} y={base + 20} size={13} weight={800}>
                {it.name}
              </Label>
              <Label x={it.x + it.w / 2} y={base + 38} size={12} weight={600} fill={MUTED}>
                {`${it.w / s}" × ${it.l}"`}
              </Label>
            </>
          )}
        </g>
      ))}
      <line x1={10} y1={base} x2={width - 10} y2={base} stroke={MUTED} strokeWidth={1} strokeDasharray="4 4" />
    </Svg>
  );
}

// ---------------------------------------------------------------------------
// The parts of a bed (side view)
// ---------------------------------------------------------------------------
function BedAnatomy() {
  return (
    <Svg w={880} h={360} title="The parts of a bed: headboard, footboard, side rail, slats, box spring or foundation, and mattress">
      <rect x={0} y={318} width={880} height={6} fill={SAND} />
      {/* headboard */}
      <rect x={70} y={70} width={34} height={248} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
      <rect x={76} y={86} width={22} height={150} rx={3} fill={WOOD_DARK} opacity={0.35} />
      {/* footboard */}
      <rect x={600} y={196} width={30} height={122} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
      {/* side rail */}
      <rect x={104} y={238} width={496} height={22} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
      {/* slats (seen end-on) */}
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={118 + i * 40} y={226} width={22} height={12} rx={2} fill={WOOD_DARK} />
      ))}
      {/* foundation */}
      <rect x={106} y={178} width={492} height={48} rx={5} fill={GOLD_LIGHT} stroke={GOLD} strokeWidth={2} />
      {/* mattress */}
      <rect x={106} y={118} width={492} height={60} rx={14} fill="#fff" stroke={TEAL} strokeWidth={2.5} />
      <path d="M120 132 h464" stroke={TEAL_LIGHT} strokeWidth={6} strokeLinecap="round" />
      <Callout x={130} y={40} px={88} py={96} text="Headboard" />
      <Callout x={520} y={40} px={360} py={140} text="Mattress" />
      <Callout x={640} y={120} px={560} py={200} text="Box spring or foundation" anchor="start" />
      <Callout x={660} y={176} px={616} py={214} text="Footboard" />
      <Callout x={150} y={300} px={300} py={250} text="Side rail" anchor="end" />
      <Callout x={430} y={300} px={410} py={232} text="Slats" />
    </Svg>
  );
}

// ---------------------------------------------------------------------------
// What goes under the mattress: box spring vs. low-profile foundation vs. platform
// ---------------------------------------------------------------------------
function UnderMattress() {
  const s = 4.2; // pixels per inch of height
  const cols = [
    { title: "Box spring", note: "Standard height, about 9 in", base: 9, color: GOLD_LIGHT, stroke: GOLD },
    { title: "Low-profile foundation", note: "Slimmer, about 5 in", base: 5, color: GOLD_LIGHT, stroke: GOLD },
    { title: "Platform bed or slats", note: "No foundation needed", base: 0, color: "none", stroke: "none" },
  ];
  const floor = 250;
  const rail = 14; // rail height in inches (to the top of the slats)
  return (
    <Svg w={780} h={300} title="Box spring, low-profile foundation and platform: how each changes the bed's height">
      <rect x={0} y={floor} width={780} height={6} fill={SAND} />
      {cols.map((c, i) => {
        const x = 30 + i * 250;
        const w = 210;
        const railTop = floor - rail * s;
        const baseTop = railTop - c.base * s;
        const mattressTop = baseTop - 12 * s;
        return (
          <g key={c.title}>
            {/* rails / platform */}
            <rect x={x} y={railTop} width={w} height={rail * s} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
            {c.base > 0 ? (
              <rect x={x + 4} y={baseTop} width={w - 8} height={c.base * s} rx={4} fill={c.color} stroke={c.stroke} strokeWidth={2} />
            ) : (
              Array.from({ length: 6 }, (_, k) => <rect key={k} x={x + 10 + k * 34} y={railTop - 6} width={24} height={6} rx={2} fill={WOOD_DARK} />)
            )}
            <rect x={x + 4} y={mattressTop} width={w - 8} height={12 * s - (c.base > 0 ? 0 : 6)} rx={12} fill="#fff" stroke={TEAL} strokeWidth={2.5} />
            {/* height marker */}
            <line x1={x + w + 10} y1={floor} x2={x + w + 10} y2={mattressTop} stroke={MUTED} strokeWidth={1.2} />
            <line x1={x + w + 5} y1={mattressTop} x2={x + w + 15} y2={mattressTop} stroke={MUTED} strokeWidth={1.2} />
            <Label x={x + w / 2} y={24} size={15} weight={800}>
              {c.title}
            </Label>
            <Label x={x + w / 2} y={44} size={12.5} weight={600} fill={MUTED}>
              {c.note}
            </Label>
            <Label x={x + w / 2} y={mattressTop + (12 * s) / 2 + 5} size={12} weight={700} fill={TEAL}>
              12" mattress
            </Label>
            {c.base > 0 && (
              <Label x={x + w / 2} y={baseTop + (c.base * s) / 2 + 5} size={12} weight={700} fill={WOOD_DARK}>
                {c.base === 9 ? "Box spring" : "Low-profile"}
              </Label>
            )}
            <Label x={x + w / 2} y={floor - (rail * s) / 2 + 5} size={12} weight={700} fill="#fff">
              {c.base > 0 ? "Side rails" : "Platform with slats"}
            </Label>
          </g>
        );
      })}
      <Label x={390} y={288} size={12.5} weight={600} fill={MUTED}>
        Same mattress, three different sleeping heights. Typical sizes; check the tag for the exact pieces.
      </Label>
    </Svg>
  );
}

// ---------------------------------------------------------------------------
// A standard metal bed frame (top view)
// ---------------------------------------------------------------------------
function StandardFrame() {
  return (
    <Svg w={880} h={360} title="A standard metal bed frame seen from above: side rails, cross bars, center support and glides">
      <g transform="translate(60 0)">
      <rect x={160} y={40} width={440} height={280} rx={8} fill="none" stroke={SAND} strokeWidth={2} strokeDasharray="6 6" />
      <Label x={380} y={30} size={12} weight={600} fill={MUTED}>
        Where the box spring or foundation sits
      </Label>
      {/* side rails */}
      <rect x={160} y={52} width={440} height={12} rx={3} fill={TEAL} />
      <rect x={160} y={296} width={440} height={12} rx={3} fill={TEAL} />
      {/* cross bars */}
      {[200, 380, 560].map((x) => (
        <rect key={x} x={x - 5} y={52} width={10} height={256} rx={3} fill={TEAL} opacity={0.85} />
      ))}
      {/* center support */}
      <rect x={160} y={176} width={440} height={8} rx={3} fill={GOLD} />
      {[260, 470].map((x) => (
        <circle key={x} cx={x} cy={180} r={9} fill="#fff" stroke={GOLD} strokeWidth={3} />
      ))}
      {/* glides */}
      {[
        [160, 58],
        [600, 58],
        [160, 302],
        [600, 302],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={9} fill="#fff" stroke={TEAL} strokeWidth={3} />
      ))}
      {/* headboard brackets */}
      <rect x={140} y={70} width={14} height={40} rx={3} fill={WOOD} />
      <rect x={140} y={250} width={14} height={40} rx={3} fill={WOOD} />
      <Callout x={640} y={52} px={560} py={58} text="Side rail" />
      <Callout x={640} y={120} px={565} py={130} text="Cross bar" />
      <Callout x={640} y={200} px={470} py={180} text="Center support leg" />
      <Callout x={640} y={300} px={600} py={302} text="Glide or caster" />
      <Callout x={120} y={150} px={147} py={100} text="Headboard bracket" anchor="end" />
      <Label x={380} y={345} size={12.5} weight={600} fill={MUTED}>
        A basic frame holds a box spring and mattress; a headboard can bolt to the brackets.
      </Label>
      </g>
    </Svg>
  );
}

const DIAGRAMS: Record<string, () => ReactNode> = {
  "bed-sizes": () => <BedSizes />,
  "bed-sizes-quiz": () => <BedSizes quiz />,
  "bed-anatomy": () => <BedAnatomy />,
  "under-mattress": () => <UnderMattress />,
  "standard-frame": () => <StandardFrame />,
};

export function Diagram({ name }: { name: string }) {
  const draw = DIAGRAMS[name];
  if (!draw) return <p className="p-4 text-sm text-muted">Diagram not found.</p>;
  return <>{draw()}</>;
}

export const diagramNames = Object.keys(DIAGRAMS);
