import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages serves the app from /<repo-name>/. The deploy workflow sets BASE automatically
// ("/" when a custom domain such as training.furnituresourcefl.com is configured).
export default defineConfig({
  base: process.env.BASE ?? "/marshmallowknitwear/",
  plugins: [react(), tailwindcss()],
  build: { sourcemap: false },
});
