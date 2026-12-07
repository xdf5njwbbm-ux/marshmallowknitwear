import type { ReactNode } from "react";
import { t } from "../i18n";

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
    <Svg w={width} h={base + (quiz ? 34 : 56)} title={quiz ? t("Six mattress outlines drawn to scale, lettered A to F") : t("Standard mattress sizes drawn to scale")}>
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
    <Svg w={880} h={360} title={t("The parts of a bed: headboard, footboard, side rail, slats, box spring or foundation, and mattress")}>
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
      <Callout x={130} y={40} px={88} py={96} text={t("Headboard")} />
      <Callout x={520} y={40} px={360} py={140} text={t("Mattress")} />
      <Callout x={640} y={120} px={560} py={200} text={t("Box spring or foundation")} anchor="start" />
      <Callout x={660} y={176} px={616} py={214} text={t("Footboard")} />
      <Callout x={150} y={300} px={300} py={250} text={t("Side rail")} anchor="end" />
      <Callout x={430} y={300} px={410} py={232} text={t("Slats")} />
    </Svg>
  );
}

// ---------------------------------------------------------------------------
// What goes under the mattress: box spring vs. low-profile foundation vs. platform
// ---------------------------------------------------------------------------
function UnderMattress() {
  const s = 4.2; // pixels per inch of height
  const cols = [
    { title: t("Box spring"), note: t("Standard height, about 9 in"), base: 9, color: GOLD_LIGHT, stroke: GOLD },
    { title: t("Low-profile foundation"), note: t("Slimmer, about 5 in"), base: 5, color: GOLD_LIGHT, stroke: GOLD },
    { title: t("Platform bed or slats"), note: t("No foundation needed"), base: 0, color: "none", stroke: "none" },
  ];
  const floor = 250;
  const rail = 14; // rail height in inches (to the top of the slats)
  return (
    <Svg w={780} h={300} title={t("Box spring, low-profile foundation and platform: how each changes the bed's height")}>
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
              {t("12\" mattress")}
            </Label>
            {c.base > 0 && (
              <Label x={x + w / 2} y={baseTop + (c.base * s) / 2 + 5} size={12} weight={700} fill={WOOD_DARK}>
                {c.base === 9 ? t("Box spring") : t("Low-profile")}
              </Label>
            )}
            <Label x={x + w / 2} y={floor - (rail * s) / 2 + 5} size={12} weight={700} fill="#fff">
              {c.base > 0 ? t("Side rails") : t("Platform with slats")}
            </Label>
          </g>
        );
      })}
      <Label x={390} y={288} size={12.5} weight={600} fill={MUTED}>
        {t("Same mattress, three different sleeping heights. Typical sizes; check the tag for the exact pieces.")}
      </Label>
    </Svg>
  );
}

// ---------------------------------------------------------------------------
// A standard metal bed frame (top view)
// ---------------------------------------------------------------------------
function StandardFrame() {
  return (
    <Svg w={880} h={360} title={t("A standard metal bed frame seen from above: side rails, cross bars, center support and glides")}>
      <g transform="translate(60 0)">
      <rect x={160} y={40} width={440} height={280} rx={8} fill="none" stroke={SAND} strokeWidth={2} strokeDasharray="6 6" />
      <Label x={380} y={30} size={12} weight={600} fill={MUTED}>
        {t("Where the box spring or foundation sits")}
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
      <Callout x={640} y={52} px={560} py={58} text={t("Side rail")} />
      <Callout x={640} y={120} px={565} py={130} text={t("Cross bar")} />
      <Callout x={640} y={200} px={470} py={180} text={t("Center support leg")} />
      <Callout x={640} y={300} px={600} py={302} text={t("Glide or caster")} />
      <Callout x={120} y={150} px={147} py={100} text={t("Headboard bracket")} anchor="end" />
      <Label x={380} y={345} size={12.5} weight={600} fill={MUTED}>
        {t("A basic frame holds a box spring and mattress; a headboard can bolt to the brackets.")}
      </Label>
      </g>
    </Svg>
  );
}


// ---------------------------------------------------------------------------
// Living room: sectionals, futons and where tables go (all top views)
// ---------------------------------------------------------------------------

/** A seat piece seen from above: back along the top, optional arms, optional chaise extension. */
function Piece({ x, y, w, d = 70, left = false, right = false, chaise = 0, fill = TEAL_LIGHT, stroke = TEAL, label, sub }: {
  x: number; y: number; w: number; d?: number; left?: boolean; right?: boolean; chaise?: number;
  fill?: string; stroke?: string; label?: string; sub?: string;
}) {
  const arm = 14;
  return (
    <g>
      <rect x={x} y={y} width={w} height={d + chaise} rx={6} fill={fill} stroke={stroke} strokeWidth={2} />
      <rect x={x + 2} y={y + 2} width={w - 4} height={14} rx={4} fill={stroke} opacity={0.35} />
      {left && <rect x={x + 2} y={y + 2} width={arm} height={d + chaise - 4} rx={4} fill={stroke} opacity={0.55} />}
      {right && <rect x={x + w - arm - 2} y={y + 2} width={arm} height={d + chaise - 4} rx={4} fill={stroke} opacity={0.55} />}
      {label && (
        <Label x={x + w / 2} y={y + (d + chaise) / 2 + 6} size={13} weight={800}>
          {label}
        </Label>
      )}
      {sub && (
        <Label x={x + w / 2} y={y + (d + chaise) / 2 + 22} size={11} weight={600} fill={MUTED}>
          {sub}
        </Label>
      )}
    </g>
  );
}

function Viewer({ x, y, text = t("You, facing the piece") }: { x: number; y: number; text?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill={GOLD} />
      <path d={`M${x - 16} ${y + 30} q16 -22 32 0`} fill={GOLD} />
      <path d={`M${x} ${y - 20} l-7 -12 h14 z`} fill={GOLD} />
      <Label x={x} y={y + 52} size={12} weight={700} fill={MUTED}>
        {text}
      </Label>
    </g>
  );
}

function LafRaf() {
  return (
    <Svg w={760} h={330} title={t("Left-arm facing and right-arm facing: stand in front of the piece; the arm is on your left (LAF) or your right (RAF)")}>
      <Piece x={60} y={60} w={240} left label={t("LAF sofa")} sub={t("Arm on your LEFT")} />
      <Viewer x={180} y={200} />
      <Piece x={460} y={60} w={240} right label={t("RAF sofa")} sub={t("Arm on your RIGHT")} />
      <Viewer x={580} y={200} />
      <Label x={380} y={30} size={14} weight={800}>
        {t("Stand in front of the piece and look at it")}
      </Label>
      <line x1={380} y1={50} x2={380} y2={300} stroke={SAND} strokeWidth={2} strokeDasharray="6 6" />
    </Svg>
  );
}

function SectionalPieces() {
  return (
    <Svg w={800} h={400} title={t("Sectional pieces seen from above: LAF loveseat, corner, armless chair, console, reclining end and RAF chaise")}>
      <Piece x={40} y={40} w={92} d={92} fill={GOLD_LIGHT} stroke={GOLD} label={t("Corner")} sub={t("joins the runs")} />
      <g transform="translate(132 40)">
        <Piece x={0} y={0} w={92} d={92} label={t("Armless")} sub={t("chair")} />
        <Piece x={92} y={0} w={70} d={92} fill={SAND} stroke={WOOD_DARK} label={t("Console")} sub={t("storage")} />
        <Piece x={162} y={0} w={100} d={92} label={t("Recliner")} sub={t("reclining end")} />
        <Piece x={262} y={0} w={150} d={92} right chaise={80} label={t("RAF chaise")} sub={t("arm on the right")} />
      </g>
      {/* the left run: back along the outside wall, arm at the far end */}
      <g transform="translate(40 302) rotate(-90)">
        <Piece x={0} y={0} w={170} d={92} left />
      </g>
      <Label x={98} y={212} size={13} weight={800}>
        {t("LAF")}
      </Label>
      <Label x={98} y={228} size={13} weight={800}>
        {t("loveseat")}
      </Label>
      <path d="M344 140 l0 36 m-10 -10 l10 10 l10 -10" stroke={TEAL} strokeWidth={2.5} fill="none" />
      <Label x={330} y={168} anchor="end" size={11.5} weight={700} fill={TEAL}>
        {t("footrest opens here")}
      </Label>
      <Viewer x={470} y={280} text={t("Stand in front of each piece, facing it, to name its arm side")} />
    </Svg>
  );
}

function SectionalShapes() {
  const block = (x: number, y: number, w: number, h: number, back?: "top" | "left" | "right") => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={TEAL_LIGHT} stroke={TEAL} strokeWidth={2} />
      {back === "top" && <rect x={x + 2} y={y + 2} width={w - 4} height={12} rx={4} fill={TEAL} opacity={0.45} />}
      {back === "left" && <rect x={x + 2} y={y + 2} width={12} height={h - 4} rx={4} fill={TEAL} opacity={0.45} />}
      {back === "right" && <rect x={x + w - 14} y={y + 2} width={12} height={h - 4} rx={4} fill={TEAL} opacity={0.45} />}
    </g>
  );
  return (
    <Svg w={780} h={250} title={t("Sectional shapes from above: L-shaped, U-shaped and sofa with chaise")}>
      <g>
        {block(40, 50, 190, 50, "top")}
        {block(40, 100, 50, 100, "left")}
        <Label x={135} y={225} size={14} weight={800}>
          {t("L-shaped")}
        </Label>
      </g>
      <g>
        {block(300, 50, 180, 50, "top")}
        {block(300, 100, 50, 100, "left")}
        {block(430, 100, 50, 100, "right")}
        <Label x={390} y={225} size={14} weight={800}>
          {t("U-shaped")}
        </Label>
      </g>
      <g>
        {block(550, 50, 190, 50, "top")}
        {block(680, 100, 60, 90)}
        <Label x={710} y={150} size={11.5} weight={700} fill={MUTED}>
          {t("chaise")}
        </Label>
        <Label x={645} y={225} size={14} weight={800}>
          {t("Sofa with chaise")}
        </Label>
      </g>
      <Label x={390} y={26} size={12.5} weight={600} fill={MUTED}>
        {t("Seen from above. The darker edge is the back of each run.")}
      </Label>
    </Svg>
  );
}

function Futon() {
  return (
    <Svg w={760} h={260} title={t("A futon from the side: upright as a sofa, folded flat as a bed")}>
      <rect x={0} y={214} width={760} height={6} fill={SAND} />
      {/* sofa position */}
      <g>
        <rect x={60} y={150} width={220} height={12} rx={3} fill={WOOD} />
        <rect x={70} y={162} width={10} height={52} fill={WOOD_DARK} />
        <rect x={260} y={162} width={10} height={52} fill={WOOD_DARK} />
        <rect x={64} y={120} width={212} height={30} rx={10} fill="#fff" stroke={TEAL} strokeWidth={2.5} />
        <rect x={60} y={40} width={30} height={110} rx={10} fill="#fff" stroke={TEAL} strokeWidth={2.5} transform="rotate(-12 75 150)" />
        <Label x={170} y={248} size={14} weight={800}>
          {t("Sofa position")}
        </Label>
      </g>
      {/* bed position */}
      <g>
        <rect x={420} y={150} width={300} height={12} rx={3} fill={WOOD} />
        <rect x={430} y={162} width={10} height={52} fill={WOOD_DARK} />
        <rect x={700} y={162} width={10} height={52} fill={WOOD_DARK} />
        <rect x={424} y={120} width={292} height={30} rx={10} fill="#fff" stroke={TEAL} strokeWidth={2.5} />
        <Label x={570} y={248} size={14} weight={800}>
          {t("Bed position")}
        </Label>
      </g>
      <path d="M320 110 q40 -40 80 0" stroke={GOLD} strokeWidth={3} fill="none" />
      <path d="M392 102 l8 8 l-10 4" stroke={GOLD} strokeWidth={3} fill="none" />
      <Label x={360} y={60} size={12.5} weight={700} fill={MUTED}>
        {t("The back folds down")}
      </Label>
      <Label x={380} y={22} size={12.5} weight={600} fill={MUTED}>
        {t("One frame and one thick mattress pad that bends with it")}
      </Label>
    </Svg>
  );
}

function LivingTables() {
  return (
    <Svg w={780} h={400} title={t("Where living room tables go: sofa table behind the sofa, end tables at each end, coffee table in front, chairside table by a chair")}>
      {/* sofa table */}
      <rect x={250} y={30} width={280} height={30} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
      <Label x={390} y={50} size={12} weight={800} fill="#fff">
        {t("Sofa table (behind the sofa)")}
      </Label>
      {/* sofa */}
      <Piece x={220} y={70} w={340} d={90} left right label={t("Sofa")} />
      {/* end tables */}
      <rect x={150} y={80} width={60} height={60} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
      <rect x={570} y={80} width={60} height={60} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
      <Label x={180} y={160} size={12} weight={800}>
        {t("End table")}
      </Label>
      <Label x={600} y={160} size={12} weight={800}>
        {t("End table")}
      </Label>
      {/* coffee table */}
      <rect x={290} y={200} width={200} height={80} rx={8} fill={GOLD_LIGHT} stroke={GOLD} strokeWidth={2} />
      <Label x={390} y={245} size={13} weight={800}>
        {t("Coffee (cocktail) table")}
      </Label>
      <Label x={390} y={300} size={11.5} weight={600} fill={MUTED}>
        {t("In front of the sofa, about 14 to 18 inches away")}
      </Label>
      {/* chair + chairside */}
      <g transform="rotate(90 680 300)">
        <Piece x={620} y={260} w={120} d={80} left right />
      </g>
      <Label x={676} y={304} size={12} weight={800}>
        {t("Chair")}
      </Label>
      <rect x={660} y={190} width={40} height={40} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
      <Label x={680} y={180} size={11.5} weight={800}>
        {t("Chairside table")}
      </Label>
      <Label x={390} y={380} size={12.5} weight={600} fill={MUTED}>
        {t("Seen from above. A console table is the same idea as a sofa table, often used in an entryway or hallway.")}
      </Label>
    </Svg>
  );
}


/** A dimension line with end ticks and a label. Horizontal when y1 === y2, otherwise vertical or diagonal. */
function DimLine({ x1, y1, x2, y2, text, dx = 0, dy = -8, fill = INK }: {
  x1: number; y1: number; x2: number; y2: number; text: string; dx?: number; dy?: number; fill?: string;
}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(ang) * 7;
  const ny = Math.cos(ang) * 7;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GOLD} strokeWidth={2} />
      <line x1={x1 - nx} y1={y1 - ny} x2={x1 + nx} y2={y1 + ny} stroke={GOLD} strokeWidth={2} />
      <line x1={x2 - nx} y1={y2 - ny} x2={x2 + nx} y2={y2 + ny} stroke={GOLD} strokeWidth={2} />
      <Label x={(x1 + x2) / 2 + dx} y={(y1 + y2) / 2 + dy} size={12.5} weight={800} fill={fill}>
        {text}
      </Label>
    </g>
  );
}

function ArmStyles() {
  const seat = (x: number) => (
    <g>
      <rect x={x + 40} y={70} width={120} height={70} rx={8} fill={TEAL_LIGHT} stroke={TEAL} strokeWidth={2} />
      <rect x={x + 40} y={130} width={120} height={40} rx={6} fill="#fff" stroke={TEAL} strokeWidth={2} />
      <rect x={x + 30} y={170} width={140} height={14} rx={3} fill={TEAL} opacity={0.5} />
      <rect x={x + 36} y={184} width={8} height={14} fill={WOOD_DARK} />
      <rect x={x + 156} y={184} width={8} height={14} fill={WOOD_DARK} />
    </g>
  );
  const arm = { fill: TEAL_LIGHT, stroke: TEAL, strokeWidth: 2.5 };
  return (
    <Svg w={800} h={250} title={t("Sofa arm styles from the front: track arm, rolled arm, flared pillow-top arm and armless")}>
      <g>
        {seat(0)}
        <rect x={14} y={104} width={30} height={70} rx={3} {...arm} />
        <Label x={100} y={228} size={14} weight={800}>
          {t("Track arm")}
        </Label>
        <Label x={100} y={244} size={11.5} weight={600} fill={MUTED}>
          {t("Straight and squared off")}
        </Label>
      </g>
      <g transform="translate(200 0)">
        {seat(0)}
        <rect x={14} y={112} width={30} height={62} rx={3} {...arm} />
        <circle cx={22} cy={112} r={17} {...arm} />
        <circle cx={22} cy={112} r={7} fill="none" stroke={TEAL} strokeWidth={1.5} />
        <Label x={100} y={228} size={14} weight={800}>
          {t("Rolled arm")}
        </Label>
        <Label x={100} y={244} size={11.5} weight={600} fill={MUTED}>
          {t("Curls outward at the top")}
        </Label>
      </g>
      <g transform="translate(400 0)">
        {seat(0)}
        <path d="M44 174 L44 120 L4 106 L14 174 Z" {...arm} strokeLinejoin="round" />
        <rect x={0} y={96} width={48} height={18} rx={9} transform="rotate(18 24 105)" {...arm} />
        <Label x={100} y={228} size={14} weight={800}>
          {t("Flared, pillow-top arm")}
        </Label>
        <Label x={100} y={244} size={11.5} weight={600} fill={MUTED}>
          {t("Angles out, padded on top")}
        </Label>
      </g>
      <g transform="translate(600 0)">
        {seat(0)}
        <Label x={100} y={228} size={14} weight={800}>
          {t("Armless")}
        </Label>
        <Label x={100} y={244} size={11.5} weight={600} fill={MUTED}>
          {t("No arm: sits inside a sectional")}
        </Label>
      </g>
      <Label x={400} y={30} size={12.5} weight={600} fill={MUTED}>
        {t("Seen from the front. Only the left arm is drawn.")}
      </Label>
    </Svg>
  );
}

function NestingTables() {
  const table = (x: number, w: number, h: number, fill = WOOD, key?: string) => (
    <g key={key}>
      <rect x={x} y={200 - h} width={w} height={10} rx={2} fill={fill} stroke={WOOD_DARK} strokeWidth={1.5} />
      <rect x={x + 4} y={210 - h} width={6} height={h - 10} fill={WOOD_DARK} />
      <rect x={x + w - 10} y={210 - h} width={6} height={h - 10} fill={WOOD_DARK} />
    </g>
  );
  return (
    <Svg w={800} h={270} title={t("Nesting tables slide under each other; bunching tables are identical and push together")}>
      <rect x={0} y={200} width={800} height={4} fill={SAND} />
      {/* nesting: tucked */}
      {table(30, 150, 110)}
      {table(45, 120, 90, "#c9a173")}
      {table(60, 90, 70, "#d9b88f")}
      <Label x={105} y={230} size={13} weight={800}>
        {t("Nesting, tucked in")}
      </Label>
      {/* nesting: spread */}
      {table(220, 150, 110)}
      {table(380, 120, 90, "#c9a173")}
      {table(510, 90, 70, "#d9b88f")}
      <Label x={400} y={230} size={13} weight={800}>
        {t("Nesting, pulled out: three sizes, three heights")}
      </Label>
      {/* bunching */}
      {table(630, 70, 80)}
      {table(700, 70, 80)}
      <Label x={700} y={230} size={13} weight={800}>
        {t("Bunching: same size,")}
      </Label>
      <Label x={700} y={246} size={13} weight={800}>
        {t("pushed together")}
      </Label>
      <Label x={400} y={34} size={12.5} weight={600} fill={MUTED}>
        {t("Seen from the front")}
      </Label>
    </Svg>
  );
}

function OccasionalStorage() {
  const base = 230;
  return (
    <Svg w={800} h={290} title={t("Bookcase, etagere, accent cabinet and curio cabinet from the front")}>
      <rect x={0} y={base} width={800} height={4} fill={SAND} />
      {/* bookcase: solid sides and back, open shelves */}
      <g>
        <rect x={40} y={40} width={130} height={base - 40} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
        {[78, 116, 154, 192].map((y) => (
          <rect key={y} x={50} y={y - 30} width={110} height={30} fill="#f3ead9" />
        ))}
        <Label x={105} y={258} size={14} weight={800}>
          {t("Bookcase")}
        </Label>
        <Label x={105} y={274} size={11.5} weight={600} fill={MUTED}>
          {t("Solid sides and back")}
        </Label>
      </g>
      {/* etagere: open frame */}
      <g>
        <rect x={230} y={40} width={8} height={base - 40} fill={WOOD_DARK} />
        <rect x={352} y={40} width={8} height={base - 40} fill={WOOD_DARK} />
        {[40, 88, 136].map((y) => (
          <rect key={y} x={226} y={y} width={138} height={7} fill={WOOD} stroke={WOOD_DARK} strokeWidth={1} />
        ))}
        <rect x={238} y={176} width={114} height={54} fill={WOOD} stroke={WOOD_DARK} strokeWidth={1.5} />
        <line x1={295} y1={176} x2={295} y2={230} stroke={WOOD_DARK} strokeWidth={1.5} />
        <Label x={295} y={258} size={14} weight={800}>
          {t("Etagere")}
        </Label>
        <Label x={295} y={274} size={11.5} weight={600} fill={MUTED}>
          {t("Open shelves you see through")}
        </Label>
      </g>
      {/* accent cabinet: doors */}
      <g>
        <rect x={420} y={120} width={150} height={100} rx={3} fill={GOLD_LIGHT} stroke={GOLD} strokeWidth={2} />
        <line x1={495} y1={120} x2={495} y2={220} stroke={GOLD} strokeWidth={2} />
        <circle cx={487} cy={170} r={3.5} fill={WOOD_DARK} />
        <circle cx={503} cy={170} r={3.5} fill={WOOD_DARK} />
        <rect x={428} y={220} width={8} height={10} fill={WOOD_DARK} />
        <rect x={554} y={220} width={8} height={10} fill={WOOD_DARK} />
        <Label x={495} y={258} size={14} weight={800}>
          {t("Accent cabinet")}
        </Label>
        <Label x={495} y={274} size={11.5} weight={600} fill={MUTED}>
          {t("Doors hide what's inside")}
        </Label>
      </g>
      {/* curio: glass */}
      <g>
        <rect x={630} y={40} width={130} height={base - 40} rx={3} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
        <rect x={640} y={50} width={110} height={170} fill="#e6f2f5" stroke={WOOD_DARK} strokeWidth={1} />
        {[95, 140, 185].map((y) => (
          <line key={y} x1={640} y1={y} x2={750} y2={y} stroke="#9fc3cc" strokeWidth={2.5} />
        ))}
        <line x1={650} y1={60} x2={672} y2={90} stroke="#fff" strokeWidth={3} />
        <Label x={695} y={258} size={14} weight={800}>
          {t("Curio cabinet")}
        </Label>
        <Label x={695} y={274} size={11.5} weight={600} fill={MUTED}>
          {t("Glass doors for display")}
        </Label>
      </g>
    </Svg>
  );
}

function RecliningClearance() {
  const floor = 230;
  const chair = (bx: number, tilt: number, backX: number) => (
    <g>
      <rect x={bx} y={200} width={110} height={30} fill={TEAL} opacity={0.35} />
      <rect x={bx} y={150} width={110} height={50} rx={8} fill={TEAL_LIGHT} stroke={TEAL} strokeWidth={2} />
      <rect x={backX} y={70} width={34} height={110} rx={10} fill={TEAL_LIGHT} stroke={TEAL} strokeWidth={2} transform={`rotate(${tilt} ${backX + 32} 180)`} />
      <rect x={bx + 110} y={150} width={95} height={18} rx={6} fill={TEAL_LIGHT} stroke={TEAL} strokeWidth={2} />
    </g>
  );
  return (
    <Svg w={800} h={320} title={t("Recliner clearance: a standard recliner tips back toward the wall; a wall-hugger slides forward")}>
      <Label x={400} y={22} size={12.5} weight={600} fill={MUTED}>
        {t("Side views, fully reclined. The darker block is the base that stays put.")}
      </Label>
      <rect x={0} y={floor} width={800} height={4} fill={SAND} />
      <rect x={20} y={50} width={8} height={floor - 50} fill={WOOD_DARK} opacity={0.5} />
      <Label x={24} y={44} size={11.5} weight={700} fill={MUTED}>
        {t("Wall")}
      </Label>
      {chair(130, -28, 80)}
      <DimLine x1={28} y1={250} x2={130} y2={250} text={t("Space the back needs")} dy={18} />
      <Label x={190} y={296} size={14} weight={800}>
        {t("Standard recliner")}
      </Label>
      <Label x={190} y={313} size={11.5} weight={600} fill={MUTED}>
        {t("The back tips into the space behind it")}
      </Label>
      <rect x={430} y={50} width={8} height={floor - 50} fill={WOOD_DARK} opacity={0.5} />
      <Label x={434} y={44} size={11.5} weight={700} fill={MUTED}>
        {t("Wall")}
      </Label>
      {chair(470, -20, 478)}
      <path d="M500 216 h40 m-10 -8 l10 8 l-10 8" stroke={GOLD} strokeWidth={2.5} fill="none" />
      <DimLine x1={438} y1={250} x2={470} y2={250} text={t("A few inches")} dy={18} />
      <Label x={600} y={296} size={14} weight={800}>
        {t("Wall-hugger (wall-saver)")}
      </Label>
      <Label x={600} y={313} size={11.5} weight={600} fill={MUTED}>
        {t("The seat slides forward as it reclines")}
      </Label>
    </Svg>
  );
}

function TvSize() {
  // 16:9 screen: a 65-inch diagonal is about 56.7 inches wide and 31.9 inches tall. 1 inch = 6 px.
  const x = 220;
  const y = 40;
  const w = 340;
  const h = 191;
  return (
    <Svg w={800} h={340} title={t("TV size is measured diagonally: a 65-inch TV is about 57 inches wide")}>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={INK} />
      <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} rx={3} fill="#2c4a52" />
      <DimLine x1={x + 8} y1={y + h - 8} x2={x + w - 8} y2={y + 8} text={t("65 inches, measured corner to corner")} dy={-14} fill="#fff" />
      <DimLine x1={x} y1={y + h + 22} x2={x + w} y2={y + h + 22} text={t("About 57 inches wide")} dy={18} />
      <rect x={x - 30} y={y + h + 52} width={w + 60} height={44} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
      <Label x={x + w / 2} y={y + h + 80} size={13} weight={800} fill="#fff">
        {t("TV console: wider than the TV itself")}
      </Label>
      <Label x={110} y={120} size={12} weight={700} fill={MUTED}>
        {t("The size on the box")}
      </Label>
      <Label x={110} y={136} size={12} weight={700} fill={MUTED}>
        {t("is the diagonal,")}
      </Label>
      <Label x={110} y={152} size={12} weight={700} fill={MUTED}>
        {t("not the width")}
      </Label>
    </Svg>
  );
}

const DIAGRAMS: Record<string, () => ReactNode> = {
  "bed-sizes": () => <BedSizes />,
  "bed-sizes-quiz": () => <BedSizes quiz />,
  "bed-anatomy": () => <BedAnatomy />,
  "under-mattress": () => <UnderMattress />,
  "standard-frame": () => <StandardFrame />,
  "laf-raf": () => <LafRaf />,
  "sectional-pieces": () => <SectionalPieces />,
  "sectional-shapes": () => <SectionalShapes />,
  "futon": () => <Futon />,
  "living-tables": () => <LivingTables />,
  "arm-styles": () => <ArmStyles />,
  "nesting-tables": () => <NestingTables />,
  "occasional-storage": () => <OccasionalStorage />,
  "recliner-clearance": () => <RecliningClearance />,
  "tv-size": () => <TvSize />,
};

export function Diagram({ name }: { name: string }) {
  const draw = DIAGRAMS[name];
  if (!draw) return <p className="p-4 text-sm text-muted">{t("Diagram not found.")}</p>;
  return <>{draw()}</>;
}

export const diagramNames = Object.keys(DIAGRAMS);
