import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('fit-to-paper scaling in pdf export', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F43/');
  const result = page.getByRole('status', { name: 'PDF result' });
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText('warnings: none');
  await page.getByLabel('Minimum font size').selectOption('12');
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText('pdf-min-font-size');
  await page.getByLabel('Paginate when too small').check();
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).not.toContainText('pdf-min-font-size');
  await expect(result).toContainText('Pages: ');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
