import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4174';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  fullyParallel: true,
  retries: 0,
  timeout: 20_000,
  use: { baseURL, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [
    { name: 'Chromium desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'Firefox tablet viewport', use: { ...devices['Desktop Firefox'], viewport: { width: 820, height: 1180 } } },
    { name: 'WebKit mobile', use: { ...devices['iPhone 13'] } },
  ],
  webServer: { command: 'node scripts/build.mjs && node scripts/serve.mjs', env: { PORT: '4174' }, url: baseURL, timeout: 30_000 },
});
