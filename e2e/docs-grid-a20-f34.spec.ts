import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('excel sheet protection and locked cells', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F34/');
  const result = page.getByRole('status', { name: 'Protection result' });
  await page.getByRole('button', { name: 'Export protected sheet' }).click();
  await expect(result).toContainText('Protected; unlocked cell styles: 1');
  const code = page.locator('pre[aria-label="Sheet protection XML"]');
  await expect(code).toContainText('sort="0" autoFilter="0"');
  await page.getByLabel('Protect sheet').uncheck();
  await page.getByRole('button', { name: 'Export protected sheet' }).click();
  await expect(result).toContainText('Not protected');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
