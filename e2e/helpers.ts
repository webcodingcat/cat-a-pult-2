import { expect, type Page } from '@playwright/test';
import type { GameState, Phase } from '../src/core/index.ts';
import type { CatapultTestHook } from '../src/testHook.ts';

const FIELD_WIDTH = 336;
const FIELD_HEIGHT = 600;
// Number of moves between the start and the end of a touch drag.
const DRAG_STEPS = 5;

// Deadline of a single waiting step.
export const WAIT = { timeout: 5_000 };

export async function state(page: Page): Promise<GameState> {
  return page.evaluate(() => (window.__catapult as CatapultTestHook).state());
}

export async function waitForPhase(page: Page, phase: Phase, options = WAIT): Promise<void> {
  await expect.poll(async () => (await state(page)).phase, options).toBe(phase);
}

// Resolves after the page has drawn the given number of animation frames.
export async function frames(page: Page, count: number): Promise<void> {
  await page.evaluate(
    (n) =>
      new Promise<void>((resolve) => {
        let left = n;
        const tick = () => {
          left -= 1;
          if (left <= 0) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    count,
  );
}

// Presses a button by keyboard: the WebKit build drops simulated mouse input (E5).
export async function press(page: Page, testId: string): Promise<void> {
  const button = page.getByTestId(testId);
  await button.focus(WAIT);
  await page.keyboard.press('Enter');
}

export async function startRound(page: Page, query = ''): Promise<void> {
  await page.goto(`./?test&seed=1${query}`);
  await expect(page.getByTestId('start-button')).toBeVisible(WAIT);
  await press(page, 'start-button');
  await waitForPhase(page, 'playing');
}

// Client position of a field point on the canvas.
export async function clientPoint(
  page: Page,
  x: number,
  y: number,
): Promise<{ x: number; y: number }> {
  const box = await page.locator('canvas').boundingBox(WAIT);
  if (!box) throw new Error('canvas has no box');
  return {
    x: box.x + (x * box.width) / FIELD_WIDTH,
    y: box.y + (y * box.height) / FIELD_HEIGHT,
  };
}

// The field keeps its proportions, lies centred in the viewport and fills
// its width or its height.
export async function expectFieldFitted(page: Page): Promise<void> {
  const canvas = await page.locator('canvas').boundingBox(WAIT);
  const box = await page.locator('.field').boundingBox(WAIT);
  expect(canvas).not.toBeNull();
  expect(box).not.toBeNull();
  if (!box || !canvas) return;
  const view = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  // proportions 336:600 on the playing field
  expect(Math.abs((canvas.width * FIELD_HEIGHT) / FIELD_WIDTH - canvas.height)).toBeLessThanOrEqual(
    1,
  );
  // the game area (strip plus field) lies inside the viewport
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

// Aims at a field point and fires with synthetic pointer events (E2, E5).
export async function fireAt(page: Page, x: number, y: number): Promise<void> {
  const canvas = page.locator('canvas');
  const point = await clientPoint(page, x, y);
  const init = {
    pointerId: 1,
    pointerType: 'mouse',
    isPrimary: true,
    clientX: point.x,
    clientY: point.y,
  };
  await canvas.dispatchEvent('pointermove', { ...init, buttons: 0 }, WAIT);
  await canvas.dispatchEvent('pointerup', { ...init, button: 0, buttons: 0 }, WAIT);
}

// Holds a key for at least `ms` of page time, measured over animation frames.
export async function holdKey(page: Page, key: string, ms: number): Promise<void> {
  await page.keyboard.down(key);
  try {
    await page.evaluate(
      (duration) =>
        new Promise<void>((resolve) => {
          const start = performance.now();
          const tick = (now: number) => {
            if (now - start >= duration) resolve();
            else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
      ms,
    );
  } finally {
    await page.keyboard.up(key);
  }
}

// Drags a finger from one field point to another and lifts it there.
// Chromium (pixel): real touch input through CDP (E2); other browsers:
// synthetic Pointer Events with pointerType 'touch' on the canvas.
export async function touchDrag(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
): Promise<void> {
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i <= DRAG_STEPS; i++) {
    const t = i / DRAG_STEPS;
    points.push(
      await clientPoint(page, from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t),
    );
  }
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) throw new Error('no drag points');

  if (page.context().browser()?.browserType().name() === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    try {
      const touch = (p: { x: number; y: number }) => [{ x: p.x, y: p.y, id: 1 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touch(first) });
      for (const p of points.slice(1)) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touch(p) });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } finally {
      await cdp.detach();
    }
    return;
  }

  const canvas = page.locator('canvas');
  const init = (p: { x: number; y: number }) => ({
    pointerId: 1,
    pointerType: 'touch',
    isPrimary: true,
    clientX: p.x,
    clientY: p.y,
  });
  await canvas.dispatchEvent('pointerdown', { ...init(first), button: 0, buttons: 1 }, WAIT);
  for (const p of points.slice(1)) {
    await canvas.dispatchEvent('pointermove', { ...init(p), button: -1, buttons: 1 }, WAIT);
  }
  await canvas.dispatchEvent('pointerup', { ...init(last), button: 0, buttons: 0 }, WAIT);
}

// Starts counting shots in the page: a shot begins when `flying` appears
// and lands when it is gone again. Checked every animation frame, so a
// short flight is not missed.
export async function watchShots(page: Page): Promise<void> {
  await page.evaluate(() => {
    const record = { fired: 0, landed: 0 };
    (window as unknown as { __shots: typeof record }).__shots = record;
    let flying = false;
    const tick = () => {
      const now = (window.__catapult as CatapultTestHook).state().flying !== null;
      if (now && !flying) record.fired += 1;
      if (!now && flying) record.landed += 1;
      flying = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// Waits until exactly one shot, counted since `watchShots`, has landed,
// and checks that no further shot follows within a few frames.
export async function expectOneShotLanded(page: Page): Promise<void> {
  const shots = () =>
    page.evaluate(
      () => (window as unknown as { __shots: { fired: number; landed: number } }).__shots,
    );
  await expect.poll(shots, WAIT).toEqual({ fired: 1, landed: 1 });
  await frames(page, 10);
  expect(await shots()).toEqual({ fired: 1, landed: 1 });
}
