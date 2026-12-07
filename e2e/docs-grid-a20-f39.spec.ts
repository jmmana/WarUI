import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('report title and note rows in exports', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F39/');
  const result = page.getByRole('status', { name: 'Banner result' });
  await page.getByLabel('Title').fill('Quarterly sales');
  await page.getByRole('button', { name: 'Export with banner' }).click();
  await expect(result).toContainText('Merged banner rows: 3');
  const code = page.locator('pre[aria-label="First rows"]');
  await expect(code).toContainText('1: Quarterly sales');
  await expect(code).toContainText('2: Filters: Active = true');
  await expect(code).toContainText('3: Id');
  await page.getByLabel('Merge across').uncheck();
  await page.getByRole('button', { name: 'Export with banner' }).click();
  await expect(result).toContainText('Merged banner rows: 0');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
