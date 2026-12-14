import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4322';
const ci = !!process.env.CI;
export default defineConfig({
  testDir: './tests',
  forbidOnly: ci,
  workers: ci ? 2 : undefined,
  use: { baseURL, reducedMotion: 'reduce', screenshot: 'only-on-failure' },
  projects: process.env.CROSS_BROWSER ? [
    ci ? { name: 'chromium', use: { browserName: 'chromium' } }
       : { name: 'chrome', use: { channel: 'chrome' } },
    { name: 'firefox', use: { browserName:'firefox' } },
    { name: 'webkit', use: { browserName:'webkit' } },
  ] : [{ name: 'default', use: { channel: process.platform === 'win32' ? 'msedge' : 'chromium' } }],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4322',
    url: baseURL,
    reuseExistingServer: !ci,
  },
});
