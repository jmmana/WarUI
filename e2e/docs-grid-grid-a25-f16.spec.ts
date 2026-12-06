import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

async function widthFor(page: import('@playwright/test').Page, anim: string) {
  await page.getByLabel('Open animation').selectOption(anim);
  await page.getByRole('button', { name: 'Open dialog' }).click();
  const status = page.getByRole('status', { name: 'Dialog layout status' });
  await expect(status).toContainText(/Grid width: [1-9]\d*px/);
  const text = (await status.textContent()) ?? '';
  await page.getByRole('button', { name: 'Close dialog' }).click();
  return /Grid width: (\d+)px/.exec(text)?.[1];
}

test('column width is identical across open animations', async ({ page }) => {
  await page.goto('/components/grid/GRID-A25-F16/');
  const none = await widthFor(page, 'none');
  const scale = await widthFor(page, 'scale');
  const slide = await widthFor(page, 'slide');
  expect(none).toBeTruthy();
  expect(scale).toBe(none);
  expect(slide).toBe(none);
});

test('Escape closes the filter menu first, then the dialog', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F16/');
  await page.getByRole('button', { name: 'Open dialog' }).click();
  const dialog = page.getByRole('dialog', { name: 'Pick customers' });
  await expect(dialog).toBeVisible();
  await page.getByRole('button', { name: 'Open filter menu' }).click();
  await expect(page.getByRole('menu', { name: 'Filter menu' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu', { name: 'Filter menu' })).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open dialog' })).toBeFocused();
});

test('reopening keeps a single observer', async ({ page }) => {
  await page.goto('/components/grid/GRID-A25-F16/');
  const status = page.getByRole('status', { name: 'Dialog layout status' });
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Open dialog' }).click();
    await expect(status).toContainText('Observers: 1');
    await expect(status).toContainText(/Grid width: [1-9]\d*px/);
    await page.getByRole('button', { name: 'Close dialog' }).click();
  }
});
