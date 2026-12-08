import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('clickable hyperlinks in exports', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F33/');
  const result = page.getByRole('status', { name: 'Link result' });
  await page.getByRole('button', { name: 'Export links' }).click();
  await expect(result).toContainText('490 hyperlinks written; javascript: present: no');
  await expect(page.getByRole('log', { name: 'Link warnings' })).toContainText('unsafe protocol');
  await page.getByLabel('Export Id as link').uncheck();
  await page.getByRole('button', { name: 'Export links' }).click();
  await expect(result).toContainText('0 hyperlinks written');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
