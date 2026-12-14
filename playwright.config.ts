import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4322';
export default defineConfig({
  testDir: './tests',
  use: { baseURL, reducedMotion: 'reduce' },
  projects: process.env.CROSS_BROWSER ? [
    { name: 'chrome', use: { channel: 'chrome' } },
    { name: 'firefox', use: { browserName:'firefox' } },
    { name: 'webkit', use: { browserName:'webkit' } },
  ] : [{ name: 'default', use: { channel: process.platform === 'win32' ? 'msedge' : 'chromium' } }],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4322',
    url: baseURL,
  },
});
