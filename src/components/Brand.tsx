import logoUrl from "../assets/furniture-source-logo.png";
import { cx } from "./ui";
import { useT } from "../i18n";

/**
 * The store's logo (teal and gold roofline over "Furniture Source") with a small
 * "Sales Academy" label. `stacked` puts the label under the logo; `inline` beside it.
 */
export function Wordmark({
  size = "md",
  layout = "stacked",
  align = "left",
}: {
  size?: "sm" | "md" | "lg";
  layout?: "stacked" | "inline";
  align?: "left" | "center";
}) {
  const t = useT();
  const logo = { sm: "h-11", md: "h-[70px]", lg: "h-[124px]" }[size];
  const label = cx(
    "font-semibold uppercase text-teal-800",
    size === "lg" ? "text-[11px] tracking-[0.42em]" : "text-[9.5px] tracking-[0.36em]",
  );

  if (layout === "inline") {
    return (
      <div className="flex items-center gap-3 select-none">
        <img src={logoUrl} alt="Furniture Source" className={cx(logo, "w-auto")} />
        <span aria-hidden className="h-7 w-px bg-line" />
        <span className={cx(label, "leading-tight")}>
          {t("Sales")}
          <br />
          {t("Academy")}
        </span>
      </div>
    );
  }

  return (
    <div className={cx("inline-flex flex-col select-none", align === "center" ? "items-center" : "items-start")}>
      <img src={logoUrl} alt="Furniture Source" className={cx(logo, "w-auto")} />
      <span className={cx(label, "mt-2.5 flex items-center gap-2")}>
        <span aria-hidden className="h-px w-4 bg-gold-500" />
        {t("Sales Academy")}
        <span aria-hidden className="h-px w-4 bg-gold-500" />
      </span>
    </div>
  );
}

/** Thin gold-and-teal band, echoing the two rooflines in the logo. */
export function BrandBand({ thin = false, className }: { thin?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cx("flex", thin ? "h-1" : "h-1.5", className)}>
      <span className="flex-1 bg-gold-500" />
      <span className="flex-1 bg-teal-700" />
    </div>
  );
}
