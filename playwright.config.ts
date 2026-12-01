import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  // Firefox sometimes crashes the page during an axe scan ("Page crashed", e2e/docs.spec.ts). Retry in CI only;
  // a test that passes on retry is reported as flaky, so it stays visible.
  retries: process.env.CI ? 2 : 0,
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: [
    {
      command: 'pnpm exec vite --host 127.0.0.1 --port 4173 --strictPort',
      url: 'http://127.0.0.1:4173/e2e/fixtures/war-element.html',
    },
    {
      command: 'pnpm --filter docs preview --host 127.0.0.1 --port 4321',
      url: 'http://127.0.0.1:4321/',
    },
    {
      command:
        'dotnet run --project dotnet/samples/BlazorServer --no-launch-profile --urls http://127.0.0.1:5181',
      env: { ASPNETCORE_ENVIRONMENT: 'Development' },
      url: 'http://127.0.0.1:5181/',
      timeout: 120_000,
    },
    {
      command:
        'dotnet run --project dotnet/samples/BlazorWasm --no-launch-profile --urls http://127.0.0.1:5182',
      env: { ASPNETCORE_ENVIRONMENT: 'Development' },
      url: 'http://127.0.0.1:5182/',
      timeout: 120_000,
    },
    {
      command:
        'pnpm --filter warui-samples exec next dev next --hostname 127.0.0.1 --port 5183',
      env: { NEXT_TELEMETRY_DISABLED: '1' },
      url: 'http://127.0.0.1:5183/',
      timeout: 120_000,
    },
  ],
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
});
