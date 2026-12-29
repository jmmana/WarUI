import { defineConfig, devices } from '@playwright/test';

// A busy CI runner can take minutes to start a server; locally each entry keeps its own wait.
const ciWait = process.env.CI ? 300_000 : undefined;

export default defineConfig({
  testDir: './e2e',
  // Shared CI hosts are slower than a laptop: wait longer and retry twice.
  expect: { timeout: process.env.CI ? 15_000 : 5_000 },
  retries: process.env.CI ? 2 : 0,
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: [
    {
      command:
        'pnpm exec vite --config e2e/vite.e2e.config.ts --host 127.0.0.1 --port 4173 --strictPort',
      url: 'http://127.0.0.1:4173/e2e/fixtures/war-element.html',
      timeout: ciWait,
    },
    {
      command: 'pnpm --filter docs preview --host 127.0.0.1 --port 4321',
      url: 'http://127.0.0.1:4321/',
      timeout: ciWait,
    },
    {
      command:
        'dotnet run --project dotnet/samples/BlazorServer --no-launch-profile --urls http://127.0.0.1:5181',
      env: { ASPNETCORE_ENVIRONMENT: 'Development' },
      url: 'http://127.0.0.1:5181/',
      timeout: ciWait ?? 120_000,
    },
    {
      command:
        'dotnet run --project dotnet/samples/BlazorWasm --no-launch-profile --urls http://127.0.0.1:5182',
      env: { ASPNETCORE_ENVIRONMENT: 'Development' },
      url: 'http://127.0.0.1:5182/',
      timeout: ciWait ?? 120_000,
    },
    {
      // Published and run as a user deploys it: a development build also loads the
      // hot reload script of the SDK, which asks for a file that is not served.
      command:
        'dotnet publish dotnet/samples/BlazorAuto --configuration Release -p:CompressionEnabled=false -p:PublishTrimmed=false --output dotnet/samples/BlazorAuto/bin/publish && cd dotnet/samples/BlazorAuto/bin/publish && dotnet BlazorAuto.dll --urls http://127.0.0.1:5184',
      env: { ASPNETCORE_ENVIRONMENT: 'Production' },
      url: 'http://127.0.0.1:5184/',
      // Trimming and compression are off: every browser shard pays for this publish.
      timeout: 300_000,
    },
    {
      // CI serves a production build: `next dev` watches the whole repo and runs out of file watchers.
      command: process.env.CI
        ? 'pnpm --filter warui-samples exec sh -c "next build next && next start next --hostname 127.0.0.1 --port 5183"'
        : 'pnpm --filter warui-samples exec next dev next --hostname 127.0.0.1 --port 5183',
      env: { NEXT_TELEMETRY_DISABLED: '1' },
      url: 'http://127.0.0.1:5183/',
      timeout: process.env.CI ? 300_000 : 120_000,
    },
    {
      // The app router sample is its own Next app: with both routers in one, the build fails.
      command: process.env.CI
        ? 'pnpm --filter warui-samples exec sh -c "next build next-app && next start next-app --hostname 127.0.0.1 --port 5185"'
        : 'pnpm --filter warui-samples exec next dev next-app --hostname 127.0.0.1 --port 5185',
      env: { NEXT_TELEMETRY_DISABLED: '1' },
      // This app has no page at the root.
      url: 'http://127.0.0.1:5185/app-router',
      timeout: process.env.CI ? 300_000 : 120_000,
    },
  ],
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
});
