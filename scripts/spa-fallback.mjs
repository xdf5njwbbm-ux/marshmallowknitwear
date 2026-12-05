// GitHub Pages has no server-side routing. Serving the app for unknown paths (404.html) lets
// links like /accept-invite and /admin/employees open directly.
import { copyFileSync } from "node:fs";

copyFileSync("dist/index.html", "dist/404.html");
console.log("dist/404.html written (single-page app fallback)");
