import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('pastes plain text, rejects oversized data and guards copied formulas', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F11/');
  const table = page.getByRole('grid', { name: 'People' });
  await page.getByRole('button', { name: 'Copy first column' }).click();
  await expect(page.getByLabel('Copied text')).toContainText("'=1+1");
  await page
    .getByRole('button', { name: 'Paste payload at first cell' })
    .click();
  await expect(
    page.getByRole('status', { name: 'Clipboard result' }),
  ).toContainText('Pasted 2 rows by 2 columns');
  await expect(table).toContainText('Ada');
  await page.getByLabel('Payload').selectOption('huge');
  await page
    .getByRole('button', { name: 'Paste payload at first cell' })
    .click();
  await expect(
    page.getByRole('log', { name: 'Rejected paste log' }),
  ).toContainText('too-many-cells');
  await expect(table).toContainText('Ada');
  await page.getByLabel('Payload').selectOption('markup');
  await page.getByLabel('Paste format').selectOption('html-sanitized');
  await page
    .getByRole('button', { name: 'Paste payload at first cell' })
    .click();
  await expect(table).toContainText('Bold');
  await expect(table.locator('img, script')).toHaveCount(0);
  await page.getByRole('button', { name: 'Copy first column' }).click();
  await expect(page.getByLabel('Copied text')).not.toContainText('=1+1');
});
