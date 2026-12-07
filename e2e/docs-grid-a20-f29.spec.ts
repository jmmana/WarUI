import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('export page setup with headers and footers', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F29/');
  const result = page.getByRole('status', { name: 'PDF result' });
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText('header: filled; cover: yes');
  await page.getByLabel('Cover page').uncheck();
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText('cover: no');
  await page.getByRole('button', { name: 'Export XLSX print settings' }).click();
  await expect(page.locator('pre[aria-label="XLSX print settings"]')).toContainText('paperSize="9"');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
