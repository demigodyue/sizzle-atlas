import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;
// SITE=http://localhost:8080 tests a site that is already running, such as the containers, instead of building one.
const SITE = process.env.SITE;
// A separate database so E2E runs never touch your dev data.
// BASE_PATH="" builds the static export for the URL root (and skips copying it to ../site).
// NEXT_PUBLIC_ACCOUNT_DEMO lets the account specs use the localStorage stand-in backend (lib/account/store.ts).
const env = { DATABASE_URL: "file:../database/e2e.db", NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`, BASE_PATH: "", NEXT_PUBLIC_ACCOUNT_DEMO: "1" };

const LIVE_SERVICES = ["*.googleapis.com", "*.google.com", "*.firebaseapp.com", "*.firebaseio.com", "*.cloudflareinsights.com", "cloudflareinsights.com"];

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: SITE ?? `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // Tests must never reach the real Firebase or analytics, even when SITE is a build with the live settings.
    launchOptions: { args: [`--host-resolver-rules=${LIVE_SERVICES.map((h) => `MAP ${h} ~NOTFOUND`).join(", ")}`] },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: SITE ? undefined : {
    command: `npm run db:setup && npx next build --webpack && node scripts/serve-static.mjs out ${PORT}`,
    url: `http://localhost:${PORT}`,
    env,
    timeout: 300_000,
    reuseExistingServer: !process.env.CI,
  },
});
