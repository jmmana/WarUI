import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('export preview in a new browser tab', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F53/');
  const result = page.getByRole('status', { name: 'Preview result' });
  const popup = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Open preview' }).click();
  await (await popup).close();
  await expect(result).toContainText('html: opened in a new tab');
  await page.getByLabel('Format').selectOption('csv');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Open preview' }).click();
  await download;
  await expect(result).toContainText('csv: preview-unsupported');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
