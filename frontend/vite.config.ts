import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { defineConfig, loadEnv } from "vite";

function resolvePublicBase(raw: string): string {
  if (!raw) return "/";

  const normalized = raw
    .replace(/\/+$/, "")
    .replace(/^\//, "");

  return `/${normalized}/`;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const proxyTarget = env.VITE_PROXY_TARGET?.trim();

  const hmrClientPort = env.VITE_HMR_CLIENT_PORT
    ? Number(env.VITE_HMR_CLIENT_PORT)
    : undefined;

  return {
    base: resolvePublicBase(env.VITE_BASE_PATH || ""),

    plugins: [react(), tailwindcss()],

    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "src"),
      },
    },

    appType: "spa",

    server: {
      host: "0.0.0.0",
      port: 5173,
      strictPort: true,

      allowedHosts: [
        "localhost",
        "127.0.0.1",
        "paciano.com",
        "www.paciano.com",
        "api.paciano.com",
      ],

      ...(hmrClientPort
        ? {
            hmr: {
              clientPort: hmrClientPort,
            },
          }
        : {}),

      watch: {
        usePolling: true,
        interval: 1000,
      },

      ...(proxyTarget
        ? {
            proxy: {
              "/api": {
                target: proxyTarget,
                changeOrigin: true,
              },
            },
          }
        : {}),
    },

    preview: {
      host: "0.0.0.0",
      port: 5173,
    },
  };
});
