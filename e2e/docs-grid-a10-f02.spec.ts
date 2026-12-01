import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('applies each text operator through the operator menu', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A10-F02/');
  const grid = page.getByRole('grid', { name: 'People' });
  const status = page.getByRole('status', { name: 'Filter result' });
  const email = page.getByRole('searchbox', { name: 'Email filter' });
  await expect(status).toHaveText('6 of 6 rows');
  await email.fill('example.org');
  await expect(status).toHaveText('3 of 6 rows');
  await page
    .getByRole('button', { name: 'Filter operator for Email: contains' })
    .click();
  await grid.getByRole('option', { name: 'notContains' }).click();
  await expect(status).toHaveText('3 of 6 rows');
  await expect(
    grid.getByRole('gridcell', { name: 'eva@mail.net' }),
  ).toBeVisible();
  await expect(page.getByLabel('Filter model')).toContainText(
    '"operator": "notContains"',
  );
  await page
    .getByRole('button', { name: 'Filter operator for Email: not contains' })
    .click();
  await grid.getByRole('option', { name: 'endsWith' }).click();
  await expect(status).toHaveText('3 of 6 rows');
  await email.fill('.com');
  await expect(status).toHaveText('2 of 6 rows');
  await email.fill('');
  await expect(status).toHaveText('6 of 6 rows');
  await expect(page.getByLabel('Filter model')).toHaveText('null');
});

test('opens the menu with Alt+Down and restricts operators', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A10-F02/');
  await page
    .getByRole('searchbox', { name: 'Email filter' })
    .press('Alt+ArrowDown');
  const list = page.getByRole('listbox', { name: 'Email operators' });
  await expect(list).toBeVisible();
  await expect(list.getByRole('option')).toHaveCount(6);
  await list.press('ArrowDown');
  await list.press('Enter');
  await expect(
    page.getByRole('button', {
      name: 'Filter operator for Email: not contains',
    }),
  ).toBeVisible();
  await page.getByRole('checkbox', { name: 'endsWith' }).uncheck();
  await page.getByRole('checkbox', { name: 'equals', exact: true }).uncheck();
  await page.getByRole('button', { name: /Filter operator for Email/ }).click();
  await expect(
    page.getByRole('listbox', { name: 'Email operators' }).getByRole('option'),
  ).toHaveCount(4);
});
