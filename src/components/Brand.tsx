import { cx } from "./ui";

/** Text wordmark. Swap in the store's official logo file here once you have it. */
export function Wordmark({ tone = "light", size = "md" }: { tone?: "light" | "dark"; size?: "sm" | "md" | "lg" }) {
  const top = { sm: "text-[10px] tracking-[0.28em]", md: "text-[11px] tracking-[0.3em]", lg: "text-xs tracking-[0.32em]" }[size];
  const bottom = { sm: "text-lg", md: "text-xl", lg: "text-3xl" }[size];
  return (
    <div className="leading-none select-none">
      <div className={cx("font-bold", top, tone === "light" ? "text-white" : "text-navy-900")}>FURNITURE SOURCE FL</div>
      <div className={cx("mt-1 font-display", bottom, tone === "light" ? "text-gold-400" : "text-gold-600")}>Sales Academy</div>
    </div>
  );
}
