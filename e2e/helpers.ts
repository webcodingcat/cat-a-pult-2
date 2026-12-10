import { expect, type Page } from '@playwright/test';
import type { GameState, Phase } from '../src/core/index.ts';
import type { CatapultTestHook } from '../src/testHook.ts';

const FIELD_WIDTH = 336;
const FIELD_HEIGHT = 600;

// Deadline of a single waiting step.
export const WAIT = { timeout: 5_000 };

export async function state(page: Page): Promise<GameState> {
  return page.evaluate(() => (window.__catapult as CatapultTestHook).state());
}

export async function waitForPhase(page: Page, phase: Phase, options = WAIT): Promise<void> {
  await expect.poll(async () => (await state(page)).phase, options).toBe(phase);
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

// Aims at a field point and fires with synthetic pointer events (E2, E5).
export async function fireAt(page: Page, x: number, y: number): Promise<void> {
  const canvas = page.locator('canvas');
  const box = await canvas.boundingBox(WAIT);
  if (!box) throw new Error('canvas has no box');
  const init = {
    pointerId: 1,
    pointerType: 'mouse',
    isPrimary: true,
    clientX: box.x + (x * box.width) / FIELD_WIDTH,
    clientY: box.y + (y * box.height) / FIELD_HEIGHT,
  };
  await canvas.dispatchEvent('pointermove', { ...init, buttons: 0 }, WAIT);
  await canvas.dispatchEvent('pointerup', { ...init, button: 0, buttons: 0 }, WAIT);
}
