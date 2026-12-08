import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('pdf horizontal overflow for wide grids', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F50/');
  const result = page.getByRole('status', { name: 'PDF result' });
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText('overflow: paginate');
  const paged = Number(/Pages: (\d+)/u.exec((await result.textContent()) ?? '')?.[1]);
  await page.getByLabel('Overflow').selectOption('shrink');
  await page.getByRole('button', { name: 'Export PDF' }).click();
  await expect(result).toContainText('overflow: shrink');
  const shrunk = Number(/Pages: (\d+)/u.exec((await result.textContent()) ?? '')?.[1]);
  expect(paged).toBeGreaterThan(shrunk);
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
