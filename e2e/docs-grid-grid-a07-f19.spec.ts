import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('toggles rule classes as values change and lists them for the focused cell', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F19/');
  const grid = page.getByRole('grid', { name: 'Ticker' });
  const acme = grid.getByRole('gridcell', { name: '-3.00', exact: true });
  await expect(acme).toHaveClass(/is-negative/);
  await expect(acme).toHaveClass(/is-crash/);
  await acme.focus();
  await expect(
    page.getByRole('status', { name: 'Applied classes' }),
  ).toContainText('is-negative');
  await page.getByRole('button', { name: 'Advance prices' }).click();
  const after = grid.getByRole('gridcell', { name: '1.00', exact: true });
  await expect(after).toHaveClass(/is-positive/);
  await expect(after).not.toHaveClass(/is-negative/);
  await expect(after).not.toHaveClass(/is-crash/);
  const halted = grid.getByRole('row', { name: /HALT/ });
  await expect(halted).toHaveClass(/row-halted/);
  await page.getByRole('checkbox', { name: 'Highlight halted rows' }).uncheck();
  await expect(grid.getByRole('row', { name: /HALT/ })).not.toHaveClass(
    /row-halted/,
  );
});
