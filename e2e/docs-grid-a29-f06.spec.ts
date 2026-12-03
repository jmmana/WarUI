import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders safely under Trusted Types with a policy or a literal fallback', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Trusted Types enforcement uses Chromium.',
  );
  await page.goto('/components/grid/GRID-A29-F06/');
  const frame = page.frameLocator(
    'iframe[title="Grid with enforced Trusted Types"]',
  );
  const cell = frame.getByRole('cell');
  await expect(cell.locator('strong')).toHaveText('Product description');
  await page.getByLabel('Trusted Types policy').selectOption('app');
  await expect(cell.locator('strong')).toHaveText('Product description');
  await page.getByLabel('Trusted Types policy').selectOption('none');
  await expect(cell).toHaveText('<strong>Product description</strong>');
  await expect(page.getByText('0 Trusted Types violations')).toBeVisible();
});

test('keeps sanitized HTML on browsers that advertise Trusted Types without a safe document parser', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Simulates a partial Trusted Types implementation.',
  );
  await page.addInitScript(() => {
    Object.defineProperty(Document, 'parseHTML', { value: undefined });
  });
  await page.goto('/components/grid/GRID-A29-F03/');
  const table = page.getByRole('table', { name: 'Product descriptions' });
  await expect(table.locator('strong')).toHaveCount(2);
  await expect(table.locator('script, iframe, [onclick]')).toHaveCount(0);
});
