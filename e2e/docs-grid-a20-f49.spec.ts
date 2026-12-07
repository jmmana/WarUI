import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('creates a grid from a file, numbers columns and reports failures', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A20-F49/');
  const result = page.getByRole('status', { name: 'Open result' });
  const code = page.locator('pre[aria-label="Generated column definitions"]');
  await page.getByRole('button', { name: 'Open sales.csv' }).click();
  await expect(result).toHaveText('Loaded 4 rows and 4 columns');
  await expect(page.getByRole('grid', { name: 'sales.csv' })).toHaveAttribute(
    'aria-rowcount',
    '5',
  );
  await expect(code).toContainText('"type": "date"');
  await expect(code).toContainText('"type": "number"');
  await expect(code).toContainText('"type": "boolean"');
  await page.getByLabel('Header row').uncheck();
  await page.getByRole('button', { name: 'Open plain.csv' }).click();
  await expect(code).toContainText('"header": "Column 1"');
  await page.getByRole('button', { name: 'Open broken.xlsx' }).click();
  await expect(result).toContainText('Could not open broken.xlsx');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
