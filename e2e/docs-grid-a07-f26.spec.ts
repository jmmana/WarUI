import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders injection payloads as literal text', async ({ page }) => {
  let dialogs = 0;
  page.on('dialog', (dialog) => {
    dialogs++;
    void dialog.dismiss();
  });
  await page.goto('/components/grid/GRID-A07-F26/');
  const table = page.getByRole('grid', { name: 'Comments' });
  await expect(
    table.getByRole('gridcell', { name: '<script>alert(1)</script>' }).first(),
  ).toBeVisible();
  await page.getByLabel('Payload sample').selectOption('handlers');
  await expect(
    table.getByRole('gridcell', { name: '<img src=x onerror=alert(1)>' }).first(),
  ).toBeVisible();
  await expect(table.locator('img, script, svg')).toHaveCount(0);
  await expect(page.locator('pre[aria-label="DOM inspector"]')).toContainText(
    'elements in cells: 0',
  );
  await page.getByLabel('Simulate Trusted Types enforcement').check();
  await expect(page.getByRole('status', { name: 'Rendering mode' })).toContainText(
    'no HTML sink used',
  );
  expect(dialogs).toBe(0);
});
