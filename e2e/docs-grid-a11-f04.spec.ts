import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const url = '/components/grid/GRID-A11-F04/';

test('toggles checkboxes without clearing others and ignores row clicks', async ({
  page,
}) => {
  await page.goto(url);
  const status = page.getByRole('status', { name: 'Selection' });
  await expect(status).toHaveText('0 selected');
  await page
    .getByRole('checkbox', { name: 'Select row: Article 1', exact: true })
    .check();
  await page
    .getByRole('checkbox', { name: 'Select row: Article 3', exact: true })
    .check();
  await expect(status).toHaveText('2 selected');
  await page.getByRole('gridcell', { name: 'Article 2', exact: true }).click();
  await expect(status).toHaveText('2 selected');
  await page
    .getByRole('checkbox', { name: 'Select row: Article 1', exact: true })
    .uncheck();
  await expect(status).toHaveText('1 selected');
});

test('selects a range with Shift and can enable row click', async ({
  page,
}) => {
  await page.goto(url);
  const status = page.getByRole('status', { name: 'Selection' });
  await page
    .getByRole('checkbox', { name: 'Select row: Article 1', exact: true })
    .check();
  await page
    .getByRole('checkbox', { name: 'Select row: Article 4', exact: true })
    .click({ modifiers: ['Shift'] });
  await expect(status).toHaveText('4 selected');
  await page.getByLabel('selectOnRowClick').check();
  await page.getByRole('gridcell', { name: 'Article 6', exact: true }).click();
  await expect(status).toHaveText('1 selected');
});

test('pins the column and supports a custom renderer', async ({ page }) => {
  await page.goto(url);
  await page.getByLabel('Pin checkbox column').check();
  await expect(
    page.getByRole('columnheader', { name: 'Select rows' }),
  ).toHaveCSS('position', 'sticky');
  await page.getByLabel('Custom checkbox renderer').check();
  const box = page.getByRole('checkbox', {
    name: 'Select row: Article 2',
    exact: true,
  });
  await expect(box).toHaveAttribute('aria-checked', 'false');
  await box.click();
  await expect(box).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('status', { name: 'Selection' })).toHaveText(
    '1 selected',
  );
});
