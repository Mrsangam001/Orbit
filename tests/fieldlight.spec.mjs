import { test, expect } from '@playwright/test';

test('the DVD shelf loops, flips, and has no playback controls', async ({ page }) => {
  await page.goto('/');
  const shelf = page.locator('[data-stage-area]');
  await expect(page.getByRole('heading', { name: 'DVD Gallery' })).toBeVisible();
  await shelf.press('ArrowLeft');
  await expect(page.locator('[data-current]')).toHaveText('15');
  await shelf.press('ArrowRight');
  await expect(page.locator('[data-current]')).toHaveText('01');
  await shelf.press('Enter');
  await expect(page.getByRole('button', { name: 'Flip disc' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('audio,video,iframe')).toHaveCount(0);
});
test('the responsive DVD shelf supports dragging', async ({ page }) => {
  await page.goto('/');
  const box = await page.locator('[data-stage-area]').boundingBox();
  const x = box.x + box.width * .65;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 100, y, { steps: 12 });
  await page.waitForTimeout(125);
  await page.mouse.up();
  await expect(page.locator('[data-current]')).toHaveText('02');
  expect(await page.locator('body').evaluate(el => el.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
