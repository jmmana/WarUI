import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('validates a shared config and switches adapter tabs', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A02-F01/');
  const table = page.getByRole('table', { name: 'Configured grid' });
  const status = page.getByRole('status', { name: 'Validation result' });
  await expect(table.getByRole('columnheader')).toHaveCount(6);
  await expect(page.getByText('Rows: 200')).toBeVisible();
  const adapters = page.getByRole('tablist', { name: 'Adapters' });
  const first = adapters.getByRole('tab', { name: 'Vanilla' });
  await first.focus();
  await first.press('ArrowRight');
  await expect(
    adapters.getByRole('tab', { name: 'Custom Element' }),
  ).toBeFocused();
  await adapters.getByRole('tab', { name: 'React' }).click();
  await expect(
    page.getByRole('tabpanel', { name: 'Adapter binding' }),
  ).toContainText('WarGrid config');
  await expect(table.getByRole('columnheader')).toHaveCount(6);
  await page
    .getByLabel('Grid configuration (JSON)')
    .fill('{"columns":[{"id":"a"},{"id":"a"}],"rowData":[]}');
  await expect(status).toContainText('column.duplicate');
  await expect(table.getByRole('columnheader')).toHaveCount(6);
  await page.getByRole('button', { name: 'Reset to sample' }).click();
  await expect(status).toHaveText('Valid');
});
