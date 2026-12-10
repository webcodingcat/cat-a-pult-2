import { expect, type Page, test } from '@playwright/test';
import {
  expectOneShotLanded,
  frames,
  holdKey,
  startRound,
  state,
  touchDrag,
  WAIT,
  watchShots,
} from './helpers.ts';

const PIVOT = { x: 168, y: 552 };
const DESKTOP = ['chromium', 'firefox', 'webkit'];
const PHONES = ['iphone', 'pixel'];
const HOLD_MS = 300;

function angleTowards(point: { x: number; y: number }): number {
  return Math.atan2(point.x - PIVOT.x, PIVOT.y - point.y);
}

async function angle(page: Page): Promise<number> {
  return (await state(page)).angle;
}

async function scrollY(page: Page): Promise<number> {
  return page.evaluate(() => window.scrollY);
}

test.describe('controls', () => {
  test('CTRL_02_ArrowKeysAim', async ({ page }, testInfo) => {
    test.skip(!DESKTOP.includes(testInfo.project.name), 'desktop keyboard only');
    await startRound(page);
    const start = await angle(page);

    await holdKey(page, 'ArrowLeft', HOLD_MS);
    await frames(page, 2);
    const left = await angle(page);
    expect(left).toBeLessThan(start);
    // released: the cannon stays where it is
    await frames(page, 15);
    expect(await angle(page)).toBe(left);

    await holdKey(page, 'ArrowRight', HOLD_MS);
    await frames(page, 2);
    const right = await angle(page);
    expect(right).toBeGreaterThan(left);
    await frames(page, 15);
    expect(await angle(page)).toBe(right);
  });

  test('CTRL_02_SpaceFires', async ({ page }, testInfo) => {
    test.skip(!DESKTOP.includes(testInfo.project.name), 'desktop keyboard only');
    await startRound(page);
    await watchShots(page);

    await page.keyboard.press('Space');
    await expectOneShotLanded(page);
    expect(await scrollY(page)).toBe(0);
  });

  test('CTRL_03_DragAimsLiftFires', async ({ page }, testInfo) => {
    test.skip(!PHONES.includes(testInfo.project.name), 'phone touch only');
    await startRound(page);
    await watchShots(page);

    const from = { x: 260, y: 300 };
    const to = { x: 80, y: 300 };
    await touchDrag(page, from, to);
    // the cannon points towards where the finger was lifted
    await expect.poll(() => angle(page), WAIT).toBeCloseTo(angleTowards(to), 1);
    await expectOneShotLanded(page);
  });

  test('CTRL_03_NoScrollNoZoom', async ({ page }, testInfo) => {
    test.skip(!PHONES.includes(testInfo.project.name), 'phone touch only');
    await startRound(page);

    // a long upward swipe would scroll the page if it were allowed to
    await touchDrag(page, { x: 168, y: 580 }, { x: 168, y: 20 });
    await frames(page, 10);
    expect(await scrollY(page)).toBe(0);

    if (testInfo.project.name === 'pixel') {
      expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);
    } else {
      // iOS scrolling cannot be emulated: check the CSS that prevents it (E2)
      const css = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        return {
          touchAction: style.touchAction,
          overscrollX: style.getPropertyValue('overscroll-behavior-x'),
          overscrollY: style.getPropertyValue('overscroll-behavior-y'),
          overflowX: style.overflowX,
          overflowY: style.overflowY,
        };
      });
      expect(css).toEqual({
        touchAction: 'none',
        overscrollX: 'none',
        overscrollY: 'none',
        overflowX: 'hidden',
        overflowY: 'hidden',
      });
    }
  });
});
