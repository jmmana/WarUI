import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('filters with typed leaves, between tuples and isNull', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A05-F03/');
  const status = page.getByRole('status', { name: 'Filter result' });
  await expect(status).toHaveText('6 of 6 rows');
  await page.getByLabel('Field', { exact: true }).selectOption('price');
  const operator = page.getByLabel('Price operator', { exact: true });
  await expect(operator.locator('option[value="contains"]')).toHaveCount(0);
  await operator.selectOption('gt');
  await page.getByLabel('Price value', { exact: true }).fill('19.99');
  await page.getByRole('button', { name: 'Apply filter' }).click();
  await expect(status).toHaveText('4 of 6 rows');
  await operator.selectOption('between');
  await page.getByLabel('Price lower value').fill('100');
  await page.getByLabel('Price upper value').fill('20');
  await page.getByRole('button', { name: 'Apply filter' }).click();
  await expect(page.getByRole('alert')).toContainText('lower bound');
  await expect(page.getByLabel('Price lower value')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await page.getByLabel('Price lower value').fill('20');
  await page.getByLabel('Price upper value').fill('100');
  await page.getByRole('button', { name: 'Apply filter' }).click();
  await expect(status).toHaveText('2 of 6 rows');
  await page.getByRole('checkbox', { name: 'Show raw leaf node' }).check();
  await expect(
    page.getByRole('region', { name: 'Raw leaf node' }),
  ).toContainText('"op": "between"');
  await operator.selectOption('isNull');
  await expect(page.getByLabel('Price value', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Apply filter' }).click();
  await expect(status).toHaveText('0 of 6 rows');
});
