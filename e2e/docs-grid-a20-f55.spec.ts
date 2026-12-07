import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('tagged accessible pdf export', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F55/');
  const result = page.getByRole('status', { name: 'PDF result' });
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText('tagged: yes; summary: yes; artifacts: yes');
  await page.getByLabel('Tagged PDF').uncheck();
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText('tagged: no');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
