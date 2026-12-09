import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('loads NDJSON, reports invalid lines and exports one row per line', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A20-F47/');
  const result = page.getByRole('status', { name: 'Import result' });
  await page.getByRole('button', { name: 'Load sample NDJSON' }).click();
  await expect(result).toContainText('3 rows loaded, 2 invalid lines skipped');
  const errors = page.getByRole('log', { name: 'Invalid lines' });
  await expect(errors).toContainText('Line 4');
  await expect(errors).toContainText('Line 6');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', '4');
  await page.getByRole('button', { name: 'Export NDJSON' }).click();
  await expect(page.locator('pre[aria-label="NDJSON export"]')).toContainText(
    '"name":"Grace Hopper"',
  );
  await page.getByLabel('Skip invalid lines').uncheck();
  await page.getByRole('button', { name: 'Load sample NDJSON' }).click();
  await expect(result).toContainText('Import failed');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
