import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolvePublicBase(raw: string): string {
  if (!raw?.trim()) {
    return "/";
  }

  const normalized = raw.trim().replace(/^\/+|\/+$/g, "");

  return normalized ? `/${normalized}/` : "/";
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  // Environment-specific API proxy.
  // Docker: Leave VITE_PROXY_TARGET empty.
  // Laragon: Set VITE_PROXY_TARGET to Laravel backend URL.
  // Production: Vite development proxy is not used.
  const proxyTarget =
    env.VITE_PROXY_TARGET?.trim() ||
    (mode === "development" ? "http://127.0.0.1:8000" : "");

  // Docker HMR client port (usually 80).
  const hmrClientPort = env.VITE_HMR_CLIENT_PORT
    ? Number(env.VITE_HMR_CLIENT_PORT)
    : undefined;

  if (
    hmrClientPort !== undefined &&
    (!Number.isInteger(hmrClientPort) ||
      hmrClientPort < 1 ||
      hmrClientPort > 65535)
  ) {
    throw new Error("Invalid VITE_HMR_CLIENT_PORT");
  }

  // Allowed frontend development hosts.
  const defaultAllowedHosts = [
    "localhost",
    "127.0.0.1",
    "paciano.com",
    "www.paciano.com",
    "api.paciano.com",
    "paciano-dev-develop.test",
    "PACIANO-DEV.test",
  ];

  const extraAllowedHosts = env.VITE_ALLOWED_HOSTS
    ?.split(",")
    .map((host) => host.trim())
    .filter(Boolean) ?? [];

  const allowedHosts = [
    ...new Set([...defaultAllowedHosts, ...extraAllowedHosts]),
  ];

  // Configure proxy only when a target is provided.
  const proxy = proxyTarget
    ? {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
        },
      }
    : undefined;

  return {
    // Frontend deployment base path.
    base: resolvePublicBase(env.VITE_BASE_PATH || ""),

    plugins: [
      react(),
      tailwindcss(),
    ],

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },

    appType: "spa",

    server: {
      host: "0.0.0.0",
      port: 5173,
      strictPort: true,

      allowedHosts,

      // HMR configuration.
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

      // Laragon proxy.
      ...(proxy ? { proxy } : {}),
    },

    preview: {
      host: "0.0.0.0",
      port: 5173,
      strictPort: true,
    },
  };
});
