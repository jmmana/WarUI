import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('images in exported cells', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F32/');
  const result = page.getByRole('status', { name: 'Image result' });
  await page.getByRole('button', { name: 'Export with images' }).click();
  await expect(result).toContainText('27 pictures embedded; media files: 1; row height: 38');
  await expect(page.getByRole('log', { name: 'Image warnings' })).toContainText('placeholder');
  await page.getByLabel('Box size').selectOption('96');
  await page.getByLabel('Include broken images').uncheck();
  await page.getByRole('button', { name: 'Export with images' }).click();
  await expect(result).toContainText('30 pictures embedded');
  await expect(result).toContainText('row height: 74');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
