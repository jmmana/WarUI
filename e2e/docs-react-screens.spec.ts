import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('the React screens guide runs the six React components', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/guides/react-screens/');

  await page.getByRole('combobox', { name: 'Model' }).click();
  await page.getByRole('option', { name: 'Gamma' }).click();
  await expect(page.getByLabel('Selected model')).toHaveText('model: c');

  await expect(page.getByLabel('Selected date')).toHaveText('day: 2026-12-15');
  await expect(page.locator('[data-react-demo="date-picker"] war-date-picker')).toBeVisible();

  await page.getByRole('button', { name: 'Stack the bars' }).click();
  await expect(page.locator('[data-react-demo="bar-chart"] war-bar-chart')).toHaveJSProperty('layout', 'stacked');

  const opener = page.getByRole('button', { name: 'Open menu' });
  await opener.click();
  await expect(page.getByLabel('Drawer state')).toHaveText('open');
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Drawer state')).toHaveText('closed');
  await expect(opener).toBeFocused();

  await page.getByRole('button', { name: 'Open dialog' }).click();
  await page.getByRole('button', { name: 'Recalculate' }).hover();
  await expect(page.getByText('Recalculates the estimate').last()).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();

  await page
    .locator('[data-react-demo="file-uploader"] input[type="file"]')
    .setInputFiles({ name: 'clip.mp4', mimeType: 'video/mp4', buffer: Buffer.from('x') });
  await expect(page.getByText('Checking the file').first()).toBeVisible();
  await expect(page.getByText('clip.mp4').first()).toBeVisible();

  expect(errors).toEqual([]);
});
