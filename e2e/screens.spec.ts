import { expect, test } from '@playwright/test';
import { controls } from '../src/input/controls.ts';
import { frames, press, startRound, state, WAIT, waitForPhase } from './helpers.ts';

const HIGH_SCORE_KEY = 'cat-a-pult-2.highscore';
// Rows every 200 ms: the round is lost within a few seconds.
const SHORT_ROUND = '&rowIntervalStartMs=200&rowIntervalMinMs=200';
const LOSS_WAIT = { timeout: 15_000 };

function firstNumber(text: string | null): number {
  const match = text?.match(/\d+/);
  if (!match) throw new Error(`no number in ${JSON.stringify(text)}`);
  return Number(match[0]);
}

test.describe('screens', () => {
  test('UI_01_StartScreen', async ({ page }) => {
    await page.goto('./?test&seed=1');
    const start = page.getByTestId('start-screen');
    await expect(start).toBeVisible(WAIT);
    await expect(start).toContainText('Cat-a-pult 2', WAIT);
    await expect(page.getByTestId('start-button')).toBeVisible(WAIT);
    await expect(page.getByTestId('start-button')).toHaveText(/Play/, WAIT);
    expect((await state(page)).phase).toBe('ready');

    await press(page, 'start-button');
    await expect(start).toBeHidden(WAIT);
    await waitForPhase(page, 'playing');
    const elapsed = (await state(page)).elapsedMs;
    await expect.poll(async () => (await state(page)).elapsedMs, WAIT).toBeGreaterThan(elapsed);
  });

  test('UI_02_GameOver', async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, '1234'), HIGH_SCORE_KEY);
    await startRound(page, SHORT_ROUND);
    await waitForPhase(page, 'over', LOSS_WAIT);

    const over = page.getByTestId('gameover-screen');
    await expect(over).toBeVisible(WAIT);
    const score = (await state(page)).score;
    await expect(page.getByTestId('gameover-score')).toContainText(String(score), WAIT);
    await expect(page.getByTestId('gameover-highscore')).toContainText('1234', WAIT);
  });

  test('UI_02_PlayAgain', async ({ page }) => {
    await startRound(page, SHORT_ROUND);
    await waitForPhase(page, 'over', LOSS_WAIT);
    await expect(page.getByTestId('gameover-screen')).toBeVisible(WAIT);

    await press(page, 'again-button');
    await expect(page.getByTestId('gameover-screen')).toBeHidden(WAIT);
    await waitForPhase(page, 'playing');
    expect((await state(page)).score).toBe(0);
  });

  test('UI_03_HudVisible', async ({ page }) => {
    await startRound(page);
    await expect(page.getByTestId('hud-score')).toBeVisible(WAIT);
    await expect(page.getByTestId('hud-score')).toContainText(
      String((await state(page)).score),
      WAIT,
    );
    await expect(page.getByTestId('pause-button')).toBeVisible(WAIT);

    const timer = page.getByTestId('hud-timer');
    await expect(timer).toBeVisible(WAIT);
    const first = firstNumber(await timer.textContent(WAIT));
    expect(first).toBeGreaterThan(0);
    await expect
      .poll(async () => firstNumber(await timer.textContent(WAIT)), WAIT)
      .toBeLessThan(first);
  });

  test('UI_03_PauseButton', async ({ page }) => {
    await startRound(page);
    const pauseScreen = page.getByTestId('pause-screen');

    // pause button and Resume
    await press(page, 'pause-button');
    await expect(pauseScreen).toBeVisible(WAIT);
    await waitForPhase(page, 'paused');
    const frozen = (await state(page)).rowTimerMs;
    await frames(page, 30);
    expect((await state(page)).rowTimerMs).toBe(frozen);

    await press(page, 'resume-button');
    await expect(pauseScreen).toBeHidden(WAIT);
    await waitForPhase(page, 'playing');
    await expect.poll(async () => (await state(page)).rowTimerMs, WAIT).toBeLessThan(frozen);

    // the P key toggles the same way
    await page.keyboard.press('p');
    await expect(pauseScreen).toBeVisible(WAIT);
    await waitForPhase(page, 'paused');
    const frozenByKey = (await state(page)).rowTimerMs;
    await frames(page, 30);
    expect((await state(page)).rowTimerMs).toBe(frozenByKey);

    await page.keyboard.press('p');
    await expect(pauseScreen).toBeHidden(WAIT);
    await waitForPhase(page, 'playing');
    await expect.poll(async () => (await state(page)).rowTimerMs, WAIT).toBeLessThan(frozenByKey);
  });

  test('UI_03_HudOwnStrip', async ({ page }) => {
    await startRound(page);
    const area = await page.locator('.field').boundingBox(WAIT);
    const field = await page.locator('canvas').boundingBox(WAIT);
    if (!area || !field) throw new Error('game area or playing field has no box');

    for (const testId of ['hud-score', 'hud-timer', 'pause-button']) {
      const element = page.getByTestId(testId);
      await expect(element).toBeVisible(WAIT);
      const box = await element.boundingBox(WAIT);
      if (!box) throw new Error(`${testId} has no box`);
      // inside the game area
      expect(box.x, testId).toBeGreaterThanOrEqual(area.x - 1);
      expect(box.y, testId).toBeGreaterThanOrEqual(area.y - 1);
      expect(box.x + box.width, testId).toBeLessThanOrEqual(area.x + area.width + 1);
      expect(box.y + box.height, testId).toBeLessThanOrEqual(area.y + area.height + 1);
      // ends at or above the top edge of the playing field
      expect(box.y + box.height, testId).toBeLessThanOrEqual(field.y + 1);
    }
  });

  test('DOC_03_ControlsListed', async ({ page }) => {
    await page.goto('./?test&seed=1');
    const start = page.getByTestId('start-screen');
    await expect(start).toBeVisible(WAIT);

    const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
    const isShown = (device: string) => (coarse ? device === 'touch' : device !== 'touch');
    const shown = controls.filter((c) => isShown(c.device));
    const hidden = controls.filter((c) => !isShown(c.device));
    expect(shown.length).toBeGreaterThan(0);

    for (const control of shown) {
      await expect(start).toContainText(control.input, WAIT);
      await expect(start).toContainText(control.action, WAIT);
    }
    const shownInputs = new Set(shown.map((c) => c.input));
    for (const control of hidden) {
      if (shownInputs.has(control.input)) continue;
      await expect(start).not.toContainText(control.input, WAIT);
    }
  });
});
