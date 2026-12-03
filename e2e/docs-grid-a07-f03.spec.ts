import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders text literally, shows placeholders and sorts by locale', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F03/');
  const table = page.getByRole('table', { name: 'Tickets' });
  await expect(table.getByText('<b>Bold</b> printer jam')).toBeVisible();
  await expect(table.getByText('empty')).toHaveCount(2);
  await page.getByLabel('Empty placeholder').fill('n/a');
  await expect(table.getByText('n/a')).toHaveCount(2);
  await page.getByLabel('Text overflow').selectOption('clip');
  await page.getByLabel('Wrap text').check();
  await page.getByLabel('Auto row height').check();
  await expect(table.getByText('(Long) The printer')).toBeVisible();
  const order = page.getByRole('status', { name: 'Subject order' });
  await page.getByLabel('Collation locale').selectOption('de');
  await page.getByRole('button', { name: 'Sort by subject' }).click();
  await expect(order).toContainText(
    'Apfel bestellen | Ärger beim Login | Zebra crossing',
  );
  await page.getByLabel('Collation locale').selectOption('sv');
  await expect(order).toContainText(
    'Apfel bestellen | Zebra crossing | Ärger beim Login',
  );
});
