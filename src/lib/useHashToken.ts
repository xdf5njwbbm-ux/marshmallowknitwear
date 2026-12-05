import { useState } from "react";

/**
 * Reads `#token=...` from the address bar once, then removes it so the token isn't left in
 * the browser history or shared by accident.
 */
export function useHashToken(): string {
  const [token] = useState(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const value = params.get("token") ?? "";
    if (window.location.hash) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }
    return value;
  });
  return token;
}
