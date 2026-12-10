import { expect, type Page, test } from '@playwright/test';
import { cellCentre, type GameState, neighbours } from '../src/core/index.ts';
import { fireAt, press, startRound, state, WAIT, waitForPhase } from './helpers.ts';

// The first row comes after 4 s, then faster down to 500 ms: time for a few
// shots, and the round is lost within about 15 s.
const SCORING_ROUND = '&rowIntervalStartMs=4000&rowIntervalStepMs=1000&rowIntervalMinMs=500';
// Rows every 200 ms: the round is lost within a few seconds.
const SHORT_ROUND = '&rowIntervalStartMs=200&rowIntervalMinMs=200';
const LOSS_WAIT = { timeout: 25_000 };
const MAX_SHOTS = 12;

// A bubble of the cannon's colour that no bubble covers from below,
// preferring one that already has a neighbour of the same colour.
function target(s: GameState): { x: number; y: number } | null {
  let best: { row: number; col: number; pairs: number } | null = null;
  for (let r = 0; r < s.grid.rows.length; r += 1) {
    for (let c = 0; c < s.grid.rows[r].length; c += 1) {
      const cell = s.grid.rows[r][c];
      if (!cell || cell.colour !== s.current.colour) continue;
      const around = neighbours(s.grid, r, c);
      if (around.some((n) => n.row === r + 1 && s.grid.rows[n.row]?.[n.col])) continue;
      const pairs = around.filter(
        (n) => s.grid.rows[n.row]?.[n.col]?.colour === cell.colour,
      ).length;
      if (!best || pairs > best.pairs || (pairs === best.pairs && r > best.row)) {
        best = { row: r, col: c, pairs };
      }
    }
  }
  return best ? cellCentre(s.grid, best.row, best.col) : null;
}

// Fires at bubbles of the cannon's colour until the score rises.
async function scorePoints(page: Page): Promise<number> {
  for (let shot = 0; shot < MAX_SHOTS; shot += 1) {
    const s = await state(page);
    if (s.phase !== 'playing') break;
    if (s.score > 0) return s.score;
    const aim = target(s) ?? { x: 168, y: 100 };
    await fireAt(page, aim.x, aim.y);
    await expect.poll(async () => (await state(page)).flying, WAIT).toBeNull();
  }
  const score = (await state(page)).score;
  expect(score).toBeGreaterThan(0);
  return score;
}

test.describe('storage', () => {
  test('ROUND_06_KeptAfterReload', async ({ page }) => {
    test.setTimeout(60_000);
    await startRound(page, SCORING_ROUND);
    await scorePoints(page);
    await waitForPhase(page, 'over', LOSS_WAIT);
    const score = (await state(page)).score;
    expect(score).toBeGreaterThan(0);
    await expect(page.getByTestId('gameover-screen')).toBeVisible(WAIT);

    await page.reload();
    const start = page.getByTestId('start-screen');
    await expect(start).toBeVisible(WAIT);
    await expect(start).toContainText(new RegExp(`(^|\\D)${score}(\\D|$)`), WAIT);
  });

  test('ROUND_06_WithoutStorage', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('blocked', 'SecurityError');
        },
      });
    });

    await page.goto(`./?test&seed=1${SHORT_ROUND}`);
    const start = page.getByTestId('start-screen');
    await expect(start).toBeVisible(WAIT);
    await expect(start).toContainText(/(^|\D)0(\D|$)/, WAIT);

    await press(page, 'start-button');
    await waitForPhase(page, 'playing');
    await waitForPhase(page, 'over', LOSS_WAIT);
    await expect(page.getByTestId('gameover-screen')).toBeVisible(WAIT);
    const score = (await state(page)).score;
    await expect(page.getByTestId('gameover-score')).toContainText(String(score), WAIT);

    await press(page, 'again-button');
    await expect(page.getByTestId('gameover-screen')).toBeHidden(WAIT);
    await waitForPhase(page, 'playing');
    expect(errors).toEqual([]);
  });
});
