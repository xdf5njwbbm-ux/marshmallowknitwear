import { cx } from "./ui";

/**
 * Text wordmark in the showroom's style: the store name in serif capitals over a small
 * tracked "Sales Academy" line. If the store hands over its official logo file, swap it in here.
 */
export function Wordmark({
  tone = "dark",
  size = "md",
  align = "left",
}: {
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  align?: "left" | "center";
}) {
  const name = { sm: "text-[17px] tracking-[0.08em]", md: "text-[21px] tracking-[0.08em]", lg: "text-[30px] tracking-[0.07em]" }[size];
  const sub = { sm: "text-[9px] tracking-[0.34em]", md: "text-[10px] tracking-[0.36em]", lg: "text-[11px] tracking-[0.4em]" }[size];
  const ink = tone === "light" ? "text-white" : "text-char-900";
  const rule = tone === "light" ? "bg-white/40" : "bg-char-900/30";
  return (
    <div className={cx("inline-flex flex-col leading-none select-none", align === "center" ? "items-center" : "items-start")}>
      <span className={cx("font-display font-semibold uppercase", name, ink)}>Furniture Source</span>
      <span className={cx("mt-1.5 flex items-center gap-2 font-semibold uppercase", sub, ink)}>
        <span aria-hidden className={cx("h-px w-4", rule)} />
        Sales Academy
        <span aria-hidden className={cx("h-px w-4", rule, align === "left" && "hidden")} />
      </span>
    </div>
  );
}
