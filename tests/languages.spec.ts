import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { constants, inflateSync } from 'node:zlib';

// The PDFs have no language tag. Their Unicode maps list every character used, and only Polish text needs "ę" (U+0119).
const hasPolishText = (pdf: Buffer) =>
  [...pdf.toString('latin1').matchAll(/stream\r?\n/g)].some(match => {
    try {
      const start = match.index + match[0].length;
      const stream = inflateSync(pdf.subarray(start), { finishFlush: constants.Z_SYNC_FLUSH }).toString('latin1');
      return stream.includes('begincmap') && stream.includes('<0119>');
    } catch {
      return false;
    }
  });

for (const [path, polish] of [['/', false], ['/pl/', true]] as const) {
  test(`${path} offers a CV in the page language`, async ({ page }) => {
    await page.goto(path);
    for (const link of await page.locator('a[download]').all()) {
      const response = await page.request.get((await link.getAttribute('href'))!);
      expect(response.headers()['content-type']).toContain('application/pdf');
      expect(hasPolishText(await response.body())).toBe(polish);
    }
  });

  test(`${path} keeps the email address readable behind Cloudflare`, async ({ request }) => {
    const html = await (await request.get(path)).text();
    expect(html).toMatch(/<!--email_off-->\s*<a href="mailto:[^"]+"[\s\S]+?<\/a>\s*<!--\/email_off-->/);
  });
}

test('interactive stack and skill examples support a keyboard', async ({ page }) => {
  await page.goto('/pl/');
  const layers = page.locator('.stack-art [role=button]');
  await expect(layers).toHaveCount(3);
  for (const [index, layer] of (await layers.all()).entries()) {
    await layer.press('Enter');
    await expect(layer).toHaveAttribute('aria-pressed','true');
    await expect(page.locator(`[data-detail="${index}"]`)).toBeVisible();
    await layer.press('Escape');
    await expect(layer).toHaveAttribute('aria-pressed','false');
  }
  const skill = page.locator('#experience summary').first();
  await skill.press('Space');
  await expect(page.locator('#experience details[open] p')).toBeVisible();
});

test('language switch preserves current request and remembers explicit choices', async ({ page }) => {
  await page.goto('/work/myesp/#main');
  const language = page.locator('#language');
  await expect(language).toHaveAttribute('href', '/pl/work/myesp/#main');
  await language.click();
  await expect(page.locator('html')).toHaveAttribute('lang','pl');
  await expect(page.locator('#esp-main')).toBeVisible();
  await page.goto('/');
  await expect(page).toHaveURL(/\/pl\/$/);
  await page.locator('[data-section=experience]').click();
  await expect(page.locator('[data-section=experience]')).toHaveAttribute('aria-current','location');
  await language.click();
  await expect(page).toHaveURL(/\/#experience$/);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang','en');
});

test('Polish CV, contact and case study work without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled:false });
  await page.goto('/pl/');
  const pdf = '/Mateusz-Kropidlowski-CV-PL.pdf';
  await expect(page.locator('.hero a[download]')).toHaveAttribute('href',pdf);
  expect((await (await page.request.get(pdf)).body()).subarray(0,5).toString()).toBe('%PDF-');
  await expect(page.locator('footer a[href^="tel:"]')).toHaveAttribute('href','tel:+48731206734');
  await page.locator('.hero .primary').click();
  await expect(page).toHaveURL(/\/pl\/work\/myesp\/$/);
  for (const id of ['desktop','link','main','portal']) {
    await page.locator(`#${id}`).click();
    await expect(page.locator(`#esp-${id}`)).toBeVisible();
  }
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await page.close();
});

test('English case study walkthrough works without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto('/work/myesp/');
  for (const id of ['desktop', 'link', 'main', 'portal']) {
    await page.locator(`#${id}`).click();
    await expect(page.locator(`#esp-${id}`)).toBeVisible();
    await expect(page.locator('.esp-panel:visible')).toHaveCount(1);
  }
  await page.locator('#main').click();
  await expect(page.locator('.esp-demo-main [data-esp-summary-percent]')).toContainText('89.2%');
  await expect(page.locator('.esp-demo-main fieldset.esp-filters').first()).toBeHidden();
  await expect(page.locator('.esp-demo-main fieldset.esp-filters').nth(1)).toBeHidden();
  await expect(page.locator('.esp-demo-main .esp-preset')).toContainText('North · 30 days · 89.2%');
  await expect(page.locator('.esp-demo-main [data-esp-request-list] details:visible')).toHaveCount(3);
  await expect(page.locator('.esp-demo-main [data-request-id="SR-051"]')).toBeHidden();
  await page.locator('#portal').click();
  await expect(page.locator('.esp-demo-portal fieldset.esp-filters').first()).toBeHidden();
  await expect(page.locator('.esp-demo-portal .esp-preset')).toContainText('Laser 02 · 30 days · 81.1%');
  await expect(page.locator('.esp-report-details summary')).toBeVisible();
  await page.locator('.esp-report-details summary').click();
  await expect(page.locator('[data-esp-report-body]')).toBeVisible();
  await page.close();
});

for (const width of [320,390,541,721,801,1366]) {
  test(`Polish navigation and layout at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    for (const path of ['/pl/','/pl/work/myesp/']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.locator('.mast').evaluate(el => el.clientHeight)).toBeLessThan(90);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}

const routes = ['/','/pl/','/work/myesp/','/pl/work/myesp/'];
const expectedSite = process.env.SITE_URL ||
  (process.env.CF_PAGES === '1' ? 'https://mateuszkropidlowski.dev' : undefined);

test('localized metadata and error page', async ({page}) => {
  for (const path of routes) {
    await page.goto(path);
    const pl = path.startsWith('/pl/');
    await expect(page.locator('html')).toHaveAttribute('lang', pl ? 'pl' : 'en');
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    const person = JSON.parse(json!);
    expect(person['@type']).toBe('Person');
    if (expectedSite) {
      const absolute = (route: string) => new URL(route, expectedSite).href;
      expect(person.url).toBe(absolute(pl ? '/pl/' : '/'));
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content',absolute(path));
      const english = path.replace(/^\/pl\//, '/');
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', absolute(path));
      for (const [lang, route] of Object.entries({ en:english, pl:`/pl${english}`, 'x-default':english })) {
        await expect(page.locator(`link[hreflang="${lang}"]`)).toHaveAttribute('href',absolute(route));
      }
      const image = pl ? '/portfolio-pl.png' : '/portfolio.png';
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',absolute(image));
      expect((await page.request.get(image)).headers()['content-type']).toContain('image/png');
    }
  }
  expect((await page.goto('/missing-page/'))?.status()).toBe(404);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex');
});

test('robots and sitemap match the published routes', async ({request}) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('User-agent: *');
  if (!expectedSite) {
    expect(robots).not.toContain('Sitemap:');
    return;
  }
  const origin = new URL(expectedSite).origin;
  expect(robots).toContain(`Sitemap: ${origin}/sitemap-index.xml`);
  expect(await (await request.get('/sitemap-index.xml')).text()).toContain(`${origin}/sitemap-0.xml`);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  for (const path of routes) expect(sitemap).toContain(`<loc>${origin}${path}</loc>`);
  expect(sitemap).not.toContain('/404');
});

for (const colorScheme of ['dark','light'] as const) {
  test(`automated WCAG checks: ${colorScheme}`, async ({page, browserName}) => {
    test.skip(browserName !== 'chromium', 'Run axe once per theme in Chromium');
    test.setTimeout(90000);
    await page.emulateMedia({colorScheme});
    for (const path of [...routes,'/404.html']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const {violations} = await new AxeBuilder({page})
        .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      expect.soft(violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),path).toEqual([]);
    }
  });
}
