import { useState } from "react";

// The first read of a page's token, kept for that page. The component can mount more than once while
// the app loads (lazy-loaded page, sign-in state settling); by then the token is gone from the address bar.
let remembered: { path: string; token: string } | null = null;

/**
 * Reads `#token=...` from the address bar once, then removes it so the token isn't left in
 * the browser history or shared by accident.
 */
export function useHashToken(): string {
  const [token] = useState(() => {
    const path = window.location.pathname;
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const value = params.get("token") ?? "";
    if (window.location.hash) {
      window.history.replaceState(window.history.state, "", path + window.location.search);
    }
    if (value) {
      remembered = { path, token: value };
      return value;
    }
    return remembered?.path === path ? remembered.token : "";
  });
  return token;
}
