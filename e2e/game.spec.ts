import { expect, type Page, test } from '@playwright/test';
import type { GameState } from '../src/core/index.ts';
import type { CatapultTestHook } from '../src/testHook.ts';

const FIELD_WIDTH = 336;
const FIELD_HEIGHT = 600;
const PIVOT = { x: 168, y: 552 };
const WAIT = { timeout: 5_000 };
const DESKTOP = ['chromium', 'firefox', 'webkit'];

async function state(page: Page): Promise<GameState> {
  return page.evaluate(() => (window.__catapult as CatapultTestHook).state());
}

function countBubbles(s: GameState): number {
  return s.grid.rows.flat().filter((cell) => cell !== null).length;
}

// Client position of a field point on the canvas.
async function clientPoint(page: Page, x: number, y: number) {
  const box = await page.locator('canvas').boundingBox(WAIT);
  if (!box) throw new Error('canvas has no box');
  return {
    x: box.x + (x * box.width) / FIELD_WIDTH,
    y: box.y + (y * box.height) / FIELD_HEIGHT,
  };
}

async function expectFieldFitted(page: Page) {
  const box = await page.locator('canvas').boundingBox(WAIT);
  expect(box).not.toBeNull();
  if (!box) return;
  const view = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  // proportions 336:600
  expect(Math.abs((box.width * FIELD_HEIGHT) / FIELD_WIDTH - box.height)).toBeLessThanOrEqual(1);
  // inside the viewport
  expect(box.x).toBeGreaterThanOrEqual(-1);
  expect(box.y).toBeGreaterThanOrEqual(-1);
  expect(box.x + box.width).toBeLessThanOrEqual(view.width + 1);
  expect(box.y + box.height).toBeLessThanOrEqual(view.height + 1);
  // centred
  expect(Math.abs(box.x + box.width / 2 - view.width / 2)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y + box.height / 2 - view.height / 2)).toBeLessThanOrEqual(1);
  // fills the viewport in one dimension
  const fills = Math.abs(box.width - view.width) <= 1 || Math.abs(box.height - view.height) <= 1;
  expect(fills).toBe(true);
}

test.describe('game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./?test&seed=1');
    await page.waitForFunction(() => window.__catapult?.state().phase === 'playing', null, WAIT);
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
