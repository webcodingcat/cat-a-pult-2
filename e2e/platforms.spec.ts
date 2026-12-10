import { expect, type Page, test } from '@playwright/test';
import {
  expectFieldFitted,
  expectOneShotLanded,
  holdKey,
  press,
  state,
  touchDrag,
  WAIT,
  waitForPhase,
  watchShots,
} from './helpers.ts';

const DESKTOP = ['chromium', 'firefox', 'webkit'];
const PHONES = ['iphone', 'pixel'];
// A row every 700 ms: a few seconds to fire, then the rows end the round.
const SHORT_ROUND = '&rowIntervalStartMs=700&rowIntervalStepMs=0&rowIntervalMinMs=700';
const LOSS_WAIT = { timeout: 20_000 };

async function openAndPlay(page: Page): Promise<void> {
  await page.goto(`./?test&seed=1${SHORT_ROUND}`);
  await expect(page.getByTestId('start-screen')).toBeVisible(WAIT);
  await press(page, 'start-button');
  await expect(page.getByTestId('start-screen')).toBeHidden(WAIT);
  await waitForPhase(page, 'playing');
}

// Rows end the round; the game-over screen shows the score and
// "Play again" starts a new round.
async function loseAndPlayAgain(page: Page): Promise<void> {
  await waitForPhase(page, 'over', LOSS_WAIT);
  const over = page.getByTestId('gameover-screen');
  await expect(over).toBeVisible(WAIT);
  const score = (await state(page)).score;
  await expect(page.getByTestId('gameover-score')).toContainText(String(score), WAIT);

  await press(page, 'again-button');
  await expect(over).toBeHidden(WAIT);
  await waitForPhase(page, 'playing');
  expect((await state(page)).score).toBe(0);
}

test.describe('platforms', () => {
  test('PLAT_01_CompleteRound', async ({ page }, testInfo) => {
    test.skip(!DESKTOP.includes(testInfo.project.name), 'desktop keyboard only');
    await openAndPlay(page);
    await watchShots(page);

    const before = (await state(page)).angle;
    await holdKey(page, 'ArrowLeft', 200);
    expect((await state(page)).angle).toBeLessThan(before);
    await page.keyboard.press('Space');
    await expectOneShotLanded(page);

    await loseAndPlayAgain(page);
  });

  test('PLAT_02_CompleteRound', async ({ page }, testInfo) => {
    test.skip(!PHONES.includes(testInfo.project.name), 'phone touch only');
    await openAndPlay(page);
    const view = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
    expect(view.height).toBeGreaterThan(view.width);
    await expect(() => expectFieldFitted(page)).toPass(WAIT);

    await watchShots(page);
    const before = (await state(page)).angle;
    await touchDrag(page, { x: 168, y: 300 }, { x: 260, y: 300 });
    await expect.poll(async () => (await state(page)).angle, WAIT).toBeGreaterThan(before);
    await expectOneShotLanded(page);

    await loseAndPlayAgain(page);
  });
});
