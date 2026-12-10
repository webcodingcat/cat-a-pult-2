import { expect, test } from '@playwright/test';
import type { GameState } from '../src/core/index.ts';
import { clientPoint, expectFieldFitted, startRound, state, WAIT } from './helpers.ts';

const PIVOT = { x: 168, y: 552 };
const DESKTOP = ['chromium', 'firefox', 'webkit'];

function countBubbles(s: GameState): number {
  return s.grid.rows.flat().filter((cell) => cell !== null).length;
}

test.describe('game', () => {
  test.beforeEach(async ({ page }) => {
    await startRound(page);
  });

  test('CTRL_01', async ({ page }, testInfo) => {
    test.skip(!DESKTOP.includes(testInfo.project.name), 'desktop mouse only');
    const before = countBubbles(await state(page));

    // a point up and to the left inside the aiming range
    const target = { x: 100, y: 300 };
    const expected = Math.atan2(target.x - PIVOT.x, PIVOT.y - target.y);
    const point = await clientPoint(page, target.x, target.y);
    await page.mouse.move(point.x, point.y);
    await expect.poll(async () => (await state(page)).angle, WAIT).toBeCloseTo(expected, 1);

    // and up to the right
    const right = { x: 260, y: 300 };
    const expectedRight = Math.atan2(right.x - PIVOT.x, PIVOT.y - right.y);
    const rightPoint = await clientPoint(page, right.x, right.y);
    await page.mouse.move(rightPoint.x, rightPoint.y);
    await expect.poll(async () => (await state(page)).angle, WAIT).toBeCloseTo(expectedRight, 1);

    await page.mouse.click(rightPoint.x, rightPoint.y);
    await expect
      .poll(async () => {
        const s = await state(page);
        return { flying: s.flying, bubbles: countBubbles(s) };
      }, WAIT)
      .toEqual({ flying: null, bubbles: before + 1 });
  });

  test('GRID_02', async ({ page }) => {
    await expect(() => expectFieldFitted(page)).toPass(WAIT);
    const grid = (await state(page)).grid;
    expect(grid.rows.every((row) => row.length === 10)).toBe(true);

    const view = page.viewportSize();
    if (!view) throw new Error('no viewport');
    // turn the viewport: portrait becomes landscape and the other way round
    await page.setViewportSize({ width: view.height, height: view.width });
    await expect(() => expectFieldFitted(page)).toPass(WAIT);

    const after = (await state(page)).grid;
    expect(after.rows.every((row) => row.length === 10)).toBe(true);
    expect(after).toEqual(grid);
  });
});
