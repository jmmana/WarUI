import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('marks edited cells, reverts and accepts changes through sorting', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F18/');
  const count = page.getByRole('status', { name: 'Dirty count' });
  await expect(count).toHaveText('0 dirty cells, 0 dirty rows');
  const edit = async (from: string, label: string, to: string) => {
    await page
      .getByRole('gridcell', { name: from, exact: true })
      .first()
      .dblclick();
    await page.getByLabel(label).fill(to);
    await page.getByLabel(label).press('Enter');
  };
  await edit('Ana', 'Owner, row 1', 'Zed');
  await expect(count).toHaveText('1 dirty cells, 1 dirty rows');
  const cell = page.getByRole('gridcell', { name: 'Zed', exact: true });
  await expect(cell).toHaveClass(/war-cell--dirty/);
  await expect(cell).toHaveAttribute('aria-description', 'modified');
  await expect(
    page.locator('pre[aria-label="getChanges() JSON"]'),
  ).toContainText('"oldValue": "Ana"');
  await edit('Zed', 'Owner, row 1', 'Ana');
  await expect(count).toHaveText('0 dirty cells, 0 dirty rows');
  await edit('Ana', 'Owner, row 1', 'Zed');
  await edit('5000', 'Planned, row 1', '5500');
  await expect(count).toHaveText('2 dirty cells, 1 dirty rows');
  await page.getByRole('columnheader', { name: /Planned/ }).click();
  await expect(count).toHaveText('2 dirty cells, 1 dirty rows');
  await page.getByRole('button', { name: 'Revert all' }).click();
  await expect(count).toHaveText('0 dirty cells, 0 dirty rows');
  await edit('Ana', 'Owner, row 1', 'Zed');
  await expect(count).toHaveText('1 dirty cells, 1 dirty rows');
  await page.getByRole('button', { name: 'Accept all' }).click();
  await expect(count).toHaveText('0 dirty cells, 0 dirty rows');
  await expect(
    page.getByRole('gridcell', { name: 'Zed', exact: true }),
  ).toBeVisible();
});
