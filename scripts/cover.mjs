import { chromium } from '@playwright/test';

const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : 'chromium' });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    colorScheme: 'light', reducedMotion: 'reduce',
  });
  for (const [route, file] of [['/', 'portfolio'], ['/pl/', 'portfolio-pl']]) {
    await page.goto(`http://127.0.0.1:4321${route}`, { waitUntil: 'networkidle' });
    await page.locator('.hero').waitFor();
    await page.addStyleTag({content: `
      .mast nav, .preferences, .actions, .meta, .block, footer, .art .stack-art p { display:none }
      .mast { border:none; min-height:96px }
      .brand { font-size:26px }
      main .hero { padding:0 }
      .tag { font-size:17px }
    `});
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `.astro/${file}.png` });
  }
  // Update public assets only after both captures to avoid a Vite reload.
  const { copyFile } = await import('node:fs/promises');
  for (const file of ['portfolio','portfolio-pl']) {
    await copyFile(`.astro/${file}.png`, `public/${file}.png`);
  }
} finally {
  await browser.close();
}
