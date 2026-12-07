import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('export as a native excel table', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F30/');
  const result = page.getByRole('status', { name: 'Table result' });
  await page.getByRole('button', { name: 'Export table' }).click();
  await expect(result).toContainText('Table People covers A1:K501');
  await page.getByLabel('Totals row').check();
  await page.getByRole('button', { name: 'Export table' }).click();
  await expect(result).toContainText('covers A1:K502; totals formulas: yes');
  await expect(page.locator('pre[aria-label="Table XML"]')).toContainText('totalsRowCount="1"');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
