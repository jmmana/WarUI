import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('pdf watermarks', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F37/');
  const result = page.getByRole('status', { name: 'PDF result' });
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText(/Pages: (\d+); watermarks: \1; layer: behind/u);
  await page.getByLabel('Layer').selectOption('above');
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText('layer: above');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
