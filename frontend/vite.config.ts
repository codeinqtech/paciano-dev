import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { defineConfig } from "vite";

function resolvePublicBase(): string {
  const raw = process.env.VITE_BASE_PATH?.trim() || "";
  if (!raw) {
    return "/";
  }
  const normalized = raw.replace(/\/+$/, "").replace(/^\//, "");
  return `/${normalized}/`;
}

/**
 * Laravel `public/` URL for dev proxy.
 * Default: `php artisan serve` — Laragon: set VITE_PROXY_TARGET in .env.development
 */
const devProxyTarget =
  process.env.VITE_PROXY_TARGET?.trim() || "http://127.0.0.1:8000";

export default defineConfig({
  base: resolvePublicBase(),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  appType: "spa",
  server: {
    host: "0.0.0.0",
    port: parseInt(process.env.PORT || "5173", 10),
    strictPort: true,
    proxy: {
      "/api": {
        target: devProxyTarget,
        changeOrigin: true,
      },
      "/uploads": {
        target: devProxyTarget,
        changeOrigin: true,
      },
      "/media": {
        target: devProxyTarget,
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: "0.0.0.0",
    port: parseInt(process.env.PORT || "5173", 10),
  },
});
