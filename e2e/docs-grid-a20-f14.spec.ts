import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __prints: number[] };
    w.__prints = [];
    window.print = () => {
      window.dispatchEvent(new Event('beforeprint'));
      w.__prints.push(
        document.querySelectorAll('.wg-print-root tbody tr').length,
      );
      window.dispatchEvent(new Event('afterprint'));
    };
  });
});

test('prints all 500 rows and removes the print DOM afterwards', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F14/');
  await page.getByRole('button', { name: 'Print', exact: true }).click();
  await expect(
    page.getByRole('status', { name: 'Print status' }),
  ).toContainText('afterPrint rowCount=500 printed=true');
  expect(
    await page.evaluate(
      () => (window as unknown as { __prints: number[] }).__prints,
    ),
  ).toEqual([500]);
  await expect(page.locator('.wg-print-root')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Print', exact: true }),
  ).toBeVisible();
});

test('preview shows the full layout; Escape closes and focus returns', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F14/');
  await page.getByLabel('Preview').check();
  await page.getByLabel('Title').fill('Stock');
  const opener = page.getByRole('button', { name: 'Print', exact: true });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Print preview' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('tbody tr')).toHaveCount(500);
  await expect(dialog.locator('caption')).toHaveText('Stock');
  await expect(dialog.locator('thead')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog:not([data-search-dialog])')).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(
    page.getByRole('status', { name: 'Print status' }),
  ).toContainText('printed=false');
});

test('preview Print button prints from the dialog', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F14/');
  await page.getByLabel('Preview').check();
  await page.getByRole('button', { name: 'Print', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Print preview' });
  await dialog.getByRole('button', { name: 'Print' }).click();
  await dialog.getByRole('button', { name: 'Close' }).click();
  expect(
    await page.evaluate(
      () => (window as unknown as { __prints: number[] }).__prints,
    ),
  ).toEqual([500]);
  await expect(
    page.getByRole('status', { name: 'Print status' }),
  ).toContainText('printed=true');
});
