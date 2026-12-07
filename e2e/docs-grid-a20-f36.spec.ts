import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('cell notes in excel export', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F36/');
  const result = page.getByRole('status', { name: 'Notes result' });
  await page.getByRole('button', { name: 'Export notes' }).click();
  await expect(result).toContainText('comments; authors: Reviewer');
  await expect(page.locator('pre[aria-label="Comments XML"]')).toContainText('<author>Reviewer</author>');
  await page.getByLabel('Hide author').check();
  await page.getByRole('button', { name: 'Export notes' }).click();
  await expect(result).toContainText('authors: hidden');
  await page.getByLabel('Include notes').uncheck();
  await page.getByRole('button', { name: 'Export notes' }).click();
  await expect(result).toContainText('0 comments');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
