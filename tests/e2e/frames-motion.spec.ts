import { test, expect } from '@playwright/test';
import { SHOW_THEME_PREVIEWS } from '../../src/site.config';

const url = '/preview/frames/';
const angle = (t: string) => { const m = /rotate\((-?[\d.]+)deg\)/.exec(t); return m ? Number(m[1]) : NaN; };

test.describe('Frames motion', () => {
  test.skip(!SHOW_THEME_PREVIEWS, 'previews are off');

  test('scrolling leaves the marks at rest', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    const mark = page.locator('#experience h2 [data-frame]');
    const rest = Number(await mark.getAttribute('data-rest'));
    await page.mouse.move(5, 5);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(150);
    expect(angle(await mark.evaluate((el) => el.style.transform))).toBe(rest);
  });

  test('a knocked mark settles back to rest', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    const mark = page.locator('#experience h2 [data-frame]');
    await mark.scrollIntoViewIfNeeded();
    const box = (await mark.boundingBox())!;
    await page.mouse.move(box.x - 40, box.y + 10);
    await page.mouse.move(box.x + 40, box.y + 10, { steps: 6 });
    await page.waitForTimeout(2500);
    expect(angle(await mark.evaluate((el) => el.style.transform))).toBeCloseTo(Number(await mark.getAttribute('data-rest')), 0);
  });

  test('the mouse passing near a mark knocks it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    const mark = page.locator('#experience h2 [data-frame]');
    await mark.scrollIntoViewIfNeeded();
    const box = (await mark.boundingBox())!;
    await page.mouse.move(box.x - 40, box.y + 10);
    await page.mouse.move(box.x + 40, box.y + 10, { steps: 6 });
    await page.waitForTimeout(60);
    const rest = Number(await mark.getAttribute('data-rest'));
    expect(Math.abs(angle(await mark.evaluate((el) => el.style.transform)) - rest)).toBeGreaterThan(0.5);
  });

  test('reduced motion keeps every mark at rest', async ({ browser }) => {
    const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } })).newPage();
    await page.goto(url);
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(150);
    for (const m of await page.locator('[data-frame]').all()) {
      expect(angle(await m.evaluate((el) => el.style.transform))).toBe(Number(await m.getAttribute('data-rest')));
    }
  });

  test('the header path follows the part being read', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    const path = page.locator('.top .fpath');
    await expect(path).toHaveText(/you/);
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-fp="experience/student_teams"]')!.scrollIntoView());
    await expect(path).toHaveText(/you\s*\/\s*experience\s*\/\s*student_teams/);
    await page.evaluate(() => document.getElementById('education')!.scrollIntoView());
    await expect(path.locator('a[aria-current]')).toHaveText('education');
    await path.locator('a', { hasText: 'you' }).click();
    await expect(path.locator('a[aria-current]')).toHaveText('you');
  });
});
