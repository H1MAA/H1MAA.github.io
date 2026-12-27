import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { listRoutes } from '../build/dist';

const routes = listRoutes();

for (const route of routes) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${route} passes axe (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
  test(`${route} has no horizontal overflow at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(route);
    const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(sw).toBeLessThanOrEqual(iw);
  });
}

test('home sections come in order: about, experience, projects, education, contact', async ({ page }) => {
  await page.goto('/');
  const ids = await page.evaluate(() =>
    ['about', 'experience', 'projects', 'education', 'contact'].map((id) => document.getElementById(id)!.getBoundingClientRect().top + window.scrollY),
  );
  expect([...ids].sort((a, b) => a - b)).toEqual(ids);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ibrahim Hamoda');
});

test('home links FreeZe to its page, which renders', async ({ page }) => {
  await page.goto('/');
  await page.locator('#projects a[href="/work/freeze/"]').first().click();
  await expect(page).toHaveURL(/\/work\/freeze\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rebuilding FreeZe');
  await expect(page.locator('#fig-1')).toBeVisible();
});

test('home renders with JavaScript off', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('/');
  await expect(page.locator('#projects h3')).toHaveCount(4);
});

test('unknown pages get the 404', async ({ page }) => {
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No position fix for this page.');
});

test('the CARLA clip is a still picture for reduced motion', async ({ browser }) => {
  for (const [reducedMotion, file] of [['reduce', 'carla-driving-still.jpg'], ['no-preference', 'carla-driving.webp']] as const) {
    const page = await (await browser.newContext({ reducedMotion })).newPage();
    await page.goto('/');
    const img = page.locator('#projects img[src$="carla-driving.webp"]');
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain(file);
  }
});
