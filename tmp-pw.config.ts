import { defineConfig, devices } from '@playwright/test';
export default defineConfig({ testDir: './e2e', webServer: { command: 'pnpm --filter docs preview --host 127.0.0.1 --port 4321', url: 'http://127.0.0.1:4321/', reuseExistingServer: true, timeout: 120000 },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] },{ name: 'firefox', use: devices['Desktop Firefox'] },{ name: 'webkit', use: devices['Desktop Safari'] }] });
