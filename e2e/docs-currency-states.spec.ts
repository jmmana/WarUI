import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('every currency reference state passes axe in both directions', async ({
  page,
}) => {
  await page.goto('/components/currency-input/CURR-A11-F10/');
  const gallery = page.locator('#preview war-currency-input');
  await expect(gallery).toHaveCount(13);
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
  for (const dir of ['rtl', 'ltr'])
    await page
      .locator('#preview > div')
      .first()
      .evaluate((box, value) => box.setAttribute('dir', value), dir);
  expect(
    (await new AxeBuilder({ page }).include('#preview').analyze()).violations,
  ).toEqual([]);
});
