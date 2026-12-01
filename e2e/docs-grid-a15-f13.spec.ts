import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('tracks dirty cells, clears them on revert and discards everything', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A15-F13/');
  const badge = page.getByRole('status', { name: 'Change count' });
  const field = (label: string) => page.getByLabel(label, { exact: true });
  const name = field('Name row 1');
  await expect(badge).toHaveText('Changes: 0');
  await name.fill('Changed');
  await name.press('Tab');
  await expect(badge).toHaveText('Changes: 1');
  await field('Name row 1').fill('Item 1');
  await field('Name row 1').press('Tab');
  await expect(badge).toHaveText('Changes: 0');
  await field('Name row 2').fill('Edited');
  await field('Name row 2').press('Tab');
  await page.getByRole('button', { name: 'Delete row 3', exact: true }).click();
  await page.getByRole('button', { name: 'Add row', exact: true }).click();
  await expect(badge).toHaveText('Changes: 3');
  await page.getByRole('button', { name: 'Discard all', exact: true }).click();
  await expect(badge).toHaveText('Changes: 0');
  await expect(field('Name row 2')).toHaveValue('Item 2');
  await expect(field('Name row 3')).toBeEnabled();
});
