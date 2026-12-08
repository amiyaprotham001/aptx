import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";
const command = process.env.CI
  ? "npm run start -- --hostname 127.0.0.1 --port 3100"
  : "npm run dev -- --hostname 127.0.0.1 --port 3100";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command,
    url: baseURL,
    env: {
      SITE_URL: baseURL,
      DEV_SERVER_ACTION_ALLOWED_ORIGINS: "localhost:3100,127.0.0.1:3100",
      SUPABASE_URL: "https://runtime-test.invalid",
      SUPABASE_PUBLISHABLE_KEY: "runtime-test-publishable-key",
    },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
