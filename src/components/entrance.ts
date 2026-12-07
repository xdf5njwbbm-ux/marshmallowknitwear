import type { CSSProperties } from "react";

/**
 * Place a section in the sign-in page's entrance sequence (see .enter-x in styles.css). Sections alternate sides:
 * the 1st, 3rd, 5th… slide in from the right and the 2nd, 4th, 6th… from the left. Desktop shows two columns, so its
 * top-to-bottom order differs from phones: pass `desktop` when it does, or null for a section phones don't show.
 */
export function enter(phone: number | null, desktop: number | null = phone): CSSProperties {
  const side = (n: number) => (n % 2 === 1 ? 1 : -1);
  const style: Record<string, number> = {};
  if (phone !== null) Object.assign(style, { "--n": phone - 1, "--x": side(phone) });
  if (desktop !== null) Object.assign(style, { "--n-lg": desktop - 1, "--x-lg": side(desktop) });
  return style as CSSProperties;
}
