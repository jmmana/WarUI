import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test.beforeEach(async ({ page }) => {
  await page.goto('/components/grid/GRID-A02-F10/');
});

test('renders the signal demo with the grid and computed header', async ({
  page,
}) => {
  await expect(page.getByRole('status', { name: 'Selected total' })).toHaveText(
    'Selected total: 0 — 0 rows',
  );
  await expect(page.getByRole('grid', { name: 'Data grid' })).toBeVisible();
  await expect(
    page
      .getByRole('grid', { name: 'Data grid' })
      .getByRole('gridcell', { name: 'Alpha' }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('grid', { name: 'Data grid' })
      .getByRole('gridcell', { name: '3', exact: true }),
  ).toBeVisible();
});

test('selecting rows with clicks updates the computed total', async ({
  page,
}) => {
  await page
    .getByRole('grid', { name: 'Data grid' })
    .getByRole('gridcell', { name: 'Alpha' })
    .click();
  await expect(page.getByRole('status', { name: 'Selected total' })).toHaveText(
    'Selected total: 3 — 1 rows',
  );
  await page
    .getByRole('grid', { name: 'Data grid' })
    .getByRole('gridcell', { name: 'Beta' })
    .click({ modifiers: ['ControlOrMeta'] });
  await expect(page.getByRole('status', { name: 'Selected total' })).toHaveText(
    'Selected total: 8 — 2 rows',
  );
  // Signal log recorded both commits.
  const log = page.getByRole('log', { name: 'Signal log' });
  await expect(log).toContainText('selection signal set [p1]');
  await expect(log).toContainText('selection signal set [p1, p2]');
});

test('deselecting with Ctrl or Cmd click converges the signals', async ({
  page,
}) => {
  await page
    .getByRole('grid', { name: 'Data grid' })
    .getByRole('gridcell', { name: 'Alpha' })
    .click();
  await expect(page.getByRole('status', { name: 'Selected total' })).toHaveText(
    'Selected total: 3 — 1 rows',
  );
  await page
    .getByRole('grid', { name: 'Data grid' })
    .getByRole('gridcell', { name: 'Alpha' })
    .click({ modifiers: ['ControlOrMeta'] });
  await expect(page.getByRole('status', { name: 'Selected total' })).toHaveText(
    'Selected total: 0 — 0 rows',
  );
  // Only the two commits are logged — no loop artifacts.
  const items = page
    .getByRole('log', { name: 'Signal log' })
    .getByRole('listitem');
  await expect(items).toHaveCount(2);
});

test('parent-side writes update the state and the header', async ({ page }) => {
  await page
    .getByRole('button', { name: 'Select first two rows (parent write)' })
    .click();
  await expect(page.getByRole('status', { name: 'Selected total' })).toHaveText(
    'Selected total: 8 — 2 rows',
  );
  await expect(page.getByRole('log', { name: 'Signal log' })).toContainText(
    'bridge.setSelection [p1, p2]',
  );
  await page
    .getByRole('button', { name: 'Clear selection (parent write)' })
    .click();
  await expect(page.getByRole('status', { name: 'Selected total' })).toHaveText(
    'Selected total: 0 — 0 rows',
  );
  await expect(page.getByRole('log', { name: 'Signal log' })).toContainText(
    'bridge.setSelection []',
  );
});

test('mutating the source signal updates the grid data', async ({ page }) => {
  await expect(
    page
      .getByRole('grid', { name: 'Data grid' })
      .getByRole('gridcell', { name: '3', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Mutate source signal' }).click();
  await expect(
    page
      .getByRole('grid', { name: 'Data grid' })
      .getByRole('gridcell', { name: '4', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('log', { name: 'Signal log' })).toContainText(
    'rowData signal set — mutation 1',
  );
  // With a parent write after the mutation, the computed total uses new prices.
  await page
    .getByRole('button', { name: 'Select first two rows (parent write)' })
    .click();
  await expect(page.getByRole('status', { name: 'Selected total' })).toHaveText(
    'Selected total: 11 — 2 rows',
  );
});

test('header announces selection changes politely', async ({ page }) => {
  const header = page.getByRole('status', { name: 'Selected total' });
  await expect(header).toHaveAttribute('aria-live', 'polite');
  await page
    .getByRole('grid', { name: 'Data grid' })
    .getByRole('gridcell', { name: 'Gamma' })
    .click();
  await expect(header).toHaveText('Selected total: 7 — 1 rows');
  // The signal log is an accessible log region.
  await expect(page.getByRole('log', { name: 'Signal log' })).toBeVisible();
});
