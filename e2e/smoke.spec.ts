import { expect, test } from '@playwright/test';

test('the page is served under the sub-path', async ({ page }) => {
  const response = await page.goto('./');
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('Cat-a-pult 2');
});
