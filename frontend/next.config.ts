import type { NextConfig } from "next";

/**
 * Static export: `npm run build` writes plain HTML/CSS/JS to `out/` and copies it to `../site`,
 * so the app opens with VS Code Live Server — no Node server, no port to start.
 *
 * Live Server serves the whole VS Code workspace folder, so the site is not at the URL root.
 * BASE_PATH is its path under that folder (default: workspace = the GitHub folder, giving
 * http://127.0.0.1:5500/sizzle-atlas/site/). Change it if you open a different folder:
 *   BASE_PATH=/site npm run build              (workspace = sizzle-atlas)
 * `npm run dev` ignores it and still serves at http://localhost:3000/.
 *
 * Live Server can't send security headers (CSP etc.); the live site and the nginx container do
 * (scripts/security-headers.mjs).
 */
const isBuild = process.env.NODE_ENV === "production";
const basePath = isBuild ? (process.env.BASE_PATH ?? "/sizzle-atlas/site").replace(/\/$/, "") : "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // /recipes/ → recipes/index.html, which any static server (Live Server included) resolves.
  trailingSlash: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    // Only the local container sets this. Always defined, so a normal build drops the emulator code completely.
    NEXT_PUBLIC_FIREBASE_EMULATORS: process.env.NEXT_PUBLIC_FIREBASE_EMULATORS ?? "",
  },
  // Tailwind runs through postcss.config.mjs (builds use webpack; see that file).
  // Static generation reads the local SQLite file from several workers at once; SQLite's default busy timeout is 0,
  // so a momentary lock fails a page ("SQLITE_BUSY"). Retry such pages instead of failing the whole build.
  // externalDir: the database code lives next to this folder, in ../database.
  experimental: { staticGenerationRetryCount: 3, externalDir: true },
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    qualities: [50, 55, 60, 70, 80],
  },
};

export default nextConfig;
