import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('standalone html export', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F48/');
  const result = page.getByRole('status', { name: 'HTML result' });
  await page.getByRole('button', { name: 'Export HTML' }).click();
  await expect(result).toContainText('styled: yes; colspan: yes; external requests: none');
  await expect(page.locator('pre[aria-label="HTML output"]')).toContainText('<!doctype html>');
  await page.getByLabel('Styled').uncheck();
  await page.getByLabel('Table only').check();
  await page.getByRole('button', { name: 'Export HTML' }).click();
  await expect(result).toContainText('styled: no');
  await expect(page.locator('pre[aria-label="HTML output"]')).toContainText('<table>');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
