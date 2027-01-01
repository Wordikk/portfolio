import { expect, test } from '@playwright/test';

test('home links to case study, experience and CV', async ({ page }) => {
  await page.goto('/');
  const cv = await page.request.get('/Mateusz-Kropidlowski-CV.pdf');
  expect(cv.status()).toBe(200);
  expect((await cv.body()).subarray(0,5).toString()).toBe('%PDF-');
  const download = page.waitForEvent('download');
  await page.getByText('Download CV').click();
  expect((await download).suggestedFilename()).toBe('Mateusz-Kropidlowski-CV.pdf');
  expect(await (await download).failure()).toBeNull();
  await page.getByText('Explore MyESP').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('MyESP');
  await page.getByText('More about my experience').click();
  await expect(page.locator('#experience')).toBeInViewport();
  await page.getByRole('link', { name: 'Contact' }).click();
  await expect(page.locator('a[href^="mailto:"]')).toBeInViewport();
});

const backgrounds = { light: 'rgb(248, 250, 255)', dark: 'rgb(11, 18, 32)' };

test('system changes apply until a keyboard choice overrides them across pages', async ({ page }) => {
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  const toggle = page.getByRole('button', {name:'Dark mode'});
  const root = page.locator('html');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.emulateMedia({colorScheme:'dark'});
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.press('Space');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS('outline-style', 'solid');
  await page.reload();
  await expect(root).toHaveCSS('background-color', backgrounds.light);
  await page.getByText('Explore MyESP').click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(root).toHaveCSS('background-color', backgrounds.light);
  await toggle.press('Enter');
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  await expect(root).toHaveCSS('background-color', backgrounds.dark);
});

for (const colorScheme of ['light','dark'] as const) {
  for (const width of [320, 390, 801, 1366]) {
    test(`${colorScheme} layout at ${width}px`, async ({ page }) => {
      await page.emulateMedia({colorScheme});
      await page.setViewportSize({ width, height: 820 });
      for (const path of ['/', '/work/myesp/']) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('html')).toHaveCSS('background-color', backgrounds[colorScheme]);
        expect(await page.locator('.mast').evaluate(el => el.clientHeight)).toBeLessThan(90);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        if (path === '/') {
          expect(await page.locator('.hero .actions').evaluate(el => el.clientHeight)).toBeLessThan(65);
          await expect(page.getByText('Mateusz Kropidłowski', {exact:true}).filter({visible:true})).toHaveCount(1);
          const panels = page.locator('.panel');
          await expect(panels).toHaveCount(2);
          for (const panel of await panels.all()) {
            expect(await panel.evaluate(el => {
              const box = el.getBoundingClientRect();
              const parent = el.parentElement!.getBoundingClientRect();
              return box.left >= parent.left && box.right <= parent.right;
            })).toBeTruthy();
          }
        }
      }
    });
  }
}

for (const reducedMotion of ['reduce','no-preference'] as const) {
  test(`animation durations: ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({reducedMotion});
    await page.goto('/');
    await expect(page.locator('.layer')).toHaveCount(3);
    await expect(page.locator('.layer').first()).toHaveCSS('animation-duration', reducedMotion === 'reduce' ? '0s' : '0.48s');
    await page.goto('/work/myesp/');
    await page.locator('#link').click();
    await expect(page.locator('#esp-link')).toHaveCSS('animation-duration', reducedMotion === 'reduce' ? '0s' : '0.18s');
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`MyESP keyboard navigation, JS: ${javaScriptEnabled}`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ javaScriptEnabled, baseURL, colorScheme:'dark', reducedMotion: 'reduce', viewport: { width: 320, height: 800 } });
    await page.goto('/work/myesp/#portal');
    await expect(page.locator('html')).toHaveCSS('background-color', backgrounds.dark);
    await expect(page.locator('#theme')).toBeVisible({visible:javaScriptEnabled});
    await expect(page.locator('#esp-portal')).toBeVisible();
    for (const id of ['desktop', 'link', 'main', 'portal']) {
      await page.locator(`#${id}`).press('Enter');
      await expect(page.locator(`#esp-${id}`)).toBeVisible();
      await expect(page.locator('.esp-panel:visible')).toHaveCount(1);
      if (javaScriptEnabled) await expect(page.locator(`#${id}`)).toHaveAttribute('aria-current','step');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    await page.goBack();
    await expect(page.locator('#esp-main')).toBeVisible();
    await page.close();
  });
}

for (const [prefix, copy] of [
  ['', { before: 'Before the SR-042 visit', after: 'After the SR-042 visit', repair: 'Nozzle replaced', report: 'nozzle replaced', oneDay: '1 day without measurement in this period.' }],
  ['/pl', { before: 'Stan przed wizytą SR-042', after: 'Stan po wizycie SR-042', repair: 'Wymieniono dyszę', report: 'wymieniono dyszę', oneDay: '1 dzień bez pomiaru w tym okresie.' }],
] as const) {
  test(`SR-042 tells one story in Main and Portal: ${prefix || '/en'}`, async ({ page }) => {
    await page.goto(`${prefix}/work/myesp/#main`);
    const main = page.locator('.esp-demo-main');
    await expect(main.getByText(copy.before)).toBeVisible();
    await main.locator('[data-esp-request-status]').selectOption('resolved');
    await expect(main.locator('[data-request-id]:visible')).toHaveCount(1);
    await main.locator('[data-esp-region]').selectOption('south');
    await main.locator('[data-esp-range]').selectOption('7');
    await expect(main.locator('[data-esp-summary-note]')).toHaveText(copy.oneDay);

    await page.locator('#portal').click();
    const portal = page.locator('.esp-demo-portal');
    await expect(portal.getByText(copy.after)).toBeVisible();
    await expect(portal.locator('.esp-timeline')).toContainText(copy.repair);
    await portal.locator('.esp-report-details summary').click();
    await expect(portal.locator('[data-esp-report-body]')).toContainText(copy.report);
    await portal.locator('[data-esp-machine]').selectOption('l07');
    await expect(portal.getByText('SR-042').filter({ visible: true })).toHaveCount(0);
  });
}

test('MyESP demo filters, availability math and fictional guardrails', async ({ page }) => {
  const eagleHosts: string[] = [];
  page.on('request', req => {
    const host = new URL(req.url()).hostname;
    if (host.includes('eagle')) eagleHosts.push(host);
  });
  await page.goto('/work/myesp/#main');
  await expect(page.getByText('fictional simulation', { exact: false })).toBeVisible();
  await expect(page.getByText('Machine controllers expose data in different ways', { exact: false })).toBeVisible();
  const percent = page.locator('.esp-demo-main [data-esp-summary-percent]');
  await expect(percent).toHaveText('89.2%');
  await page.locator('.esp-demo-main [data-esp-range]').selectOption('7');
  await expect(percent).toHaveText('85.4%');
  await page.locator('.esp-demo-main [data-esp-region]').selectOption('south');
  await expect(page.locator('[data-esp-heading]')).toHaveText('South region fleet');
  await page.locator('.esp-demo-main [data-esp-request-status]').selectOption('resolved');
  await expect(page.locator('[data-esp-request-empty]')).toBeVisible();
  await page.locator('#portal').click();
  await expect(page.locator('.esp-demo-portal [data-esp-summary-percent]')).toHaveText('81.1%');
  await page.locator('.esp-demo-portal [data-esp-range]').selectOption('7');
  await expect(page.locator('.esp-demo-portal [data-esp-summary-percent]')).toHaveText('76.2%');
  await page.locator('.esp-demo-portal [data-esp-machine]').selectOption('l07');
  await expect(page.locator('.esp-demo-portal [data-esp-summary-percent]')).toHaveText('98.3%');
  await expect(page.locator('[data-esp-report-details]')).toBeHidden();
  await expect(page.locator('[data-esp-report-empty]')).toBeVisible();
  await page.locator('.esp-demo-portal [data-esp-machine]').selectOption('l02');
  await page.locator('.esp-report-details').click();
  await expect(page.locator('[data-esp-report-body]')).toBeVisible();
  expect(eagleHosts).toEqual([]);
});
