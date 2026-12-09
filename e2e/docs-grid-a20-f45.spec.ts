import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('excel workbook pre- and post-process hooks', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F45/');
  const result = page.getByRole('status', { name: 'Hook result' });
  await page.getByRole('button', { name: 'Export with hooks' }).click();
  await expect(result).toContainText('Exported 3 sheets');
  await expect(page.locator('pre[aria-label="Workbook sheets"]')).toContainText('Cover');
  await page.getByLabel('Failing hook').check();
  await page.getByRole('button', { name: 'Export with hooks' }).click();
  await expect(result).toContainText('Export stopped: XLSX beforeRows hook failed: cover template missing');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
