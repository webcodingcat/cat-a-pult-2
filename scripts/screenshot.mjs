// Takes docs/screenshot.png: the start of a round with seed 1, phone size.
// Run from the repository root after a build (`npm run screenshot`).

import { spawn } from 'node:child_process';
import net from 'node:net';
import { chromium } from '@playwright/test';

const DEADLINE_MS = 30_000;

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForUrl(url, server) {
  const end = Date.now() + DEADLINE_MS;
  while (Date.now() < end) {
    if (server.exitCode !== null) throw new Error('vite preview exited early');
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`no answer from ${url} within ${DEADLINE_MS} ms`);
}

const port = await freePort();
const server = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], {
  stdio: 'ignore',
});
let browser;
try {
  const url = `http://localhost:${port}/cat-a-pult-2/`;
  await waitForUrl(url, server);
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 420, height: 720 },
    deviceScaleFactor: 2,
  });
  await page.goto(`${url}?test&seed=1`, { timeout: DEADLINE_MS });
  await page.getByTestId('start-button').focus({ timeout: DEADLINE_MS });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__catapult?.state().phase === 'playing', null, {
    timeout: DEADLINE_MS,
  });
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        let n = 0;
        const tick = () => (++n >= 30 ? resolve() : requestAnimationFrame(tick));
        requestAnimationFrame(tick);
      }),
  );
  await page.screenshot({ path: 'docs/screenshot.png', fullPage: true });
} finally {
  await browser?.close();
  server.kill();
}
