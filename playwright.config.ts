import { defineConfig, devices } from "@playwright/test";

const url = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";
const chromiumPath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 2,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: url,
    launchOptions: {
      executablePath: chromiumPath,
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    },
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run start -- --hostname 0.0.0.0",
    url,
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
