import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';

// The figure only exists when src/data/freeze-registration.json is present (a local or real export).
const hasData = existsSync('src/data/freeze-registration.json');
const page_ = '/work/freeze/';

test.describe('live registration figure', () => {
  test.skip(!hasData, 'no registration export in src/data');

  test('plays once on first view, then offers Replay', async ({ page }) => {
    await page.goto(page_);
    const fig = page.locator('figure.live-reg');
    await expect(fig).toHaveAttribute('data-state', 'done', { timeout: 8000 });
    await expect(fig.locator('canvas')).toBeVisible();
    await fig.locator('[data-replay]').click();
    await expect(fig).toHaveAttribute('data-state', 'playing');
  });

  test('reduced motion keeps the still frame until Replay', async ({ browser }) => {
    const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
    await page.goto(page_);
    const fig = page.locator('figure.live-reg');
    await page.waitForTimeout(1500);
    await expect(fig).toHaveAttribute('data-state', 'static');
    await expect(fig.locator('svg.registration')).toBeVisible();
    await expect(fig.locator('[data-replay]')).toBeVisible();
  });

  test('JavaScript off shows the still frame and no Replay button', async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    await page.goto(page_);
    const fig = page.locator('figure.live-reg');
    await expect(fig.locator('svg.registration')).toBeVisible();
    await expect(fig.locator('[data-replay]')).toBeHidden();
  });
});
