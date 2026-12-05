import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('qty recomputes the chain and declarations off go stale', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F14/');
  await expect(page.getByLabel('total l1')).toHaveText('22');
  await page.getByLabel('qty l1').fill('3');
  await page.getByLabel('qty l1').press('Enter');
  await expect(page.getByLabel('sub l1')).toHaveText('30');
  await expect(page.getByLabel('total l1')).toHaveText('33');
  await expect(page.getByLabel('total l2')).toHaveText('5.5');
  await expect(
    page.getByRole('status', { name: 'Recomputed columns' }),
  ).toHaveText('Recomputed: sub, tax, total');
  await page.getByLabel('dependsOn declarations on').uncheck();
  await page.getByLabel('qty l2').fill('4');
  await page.getByLabel('qty l2').press('Enter');
  await expect(page.getByLabel('sub l2')).toHaveText('5');
  await expect(
    page.getByRole('status', { name: 'Recomputed columns' }),
  ).toHaveText('Recomputed: none');
});
