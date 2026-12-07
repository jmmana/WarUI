import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('lists dropped features and fail-on-drop keeps the data', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A20-F42/');
  const result = page.getByRole('status', { name: 'Import result' });
  await page.getByRole('button', { name: 'Import sample workbook' }).click();
  await expect(result).toContainText('5 dropped items');
  const list = page.getByRole('group', { name: 'Dropped features' });
  await expect(list).toContainText('chart in xl/charts/chart1.xml');
  await expect(list).toContainText('conditional formatting in Sales');
  await expect(list).toContainText('macro');
  await page.getByLabel('Fail on drop').check();
  await page.getByRole('button', { name: 'Import sample workbook' }).click();
  await expect(result).toContainText('Import stopped');
  await expect(result).toContainText('Rows unchanged (500)');
  await page.getByRole('button', { name: 'Import clean workbook' }).click();
  await expect(result).toContainText('Nothing was dropped.');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
