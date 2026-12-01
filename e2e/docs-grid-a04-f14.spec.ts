import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('refreshes rows in place and keeps scroll position and focus', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A04-F14/');
  const status = page.getByRole('status', { name: 'Refresh status' });
  const grid = page.getByRole('grid', { name: 'Products' });
  await expect(status).toHaveText('Up to date');
  const row = grid.locator('[aria-rowindex="50001"]');
  const price = row.getByRole('gridcell').nth(2);
  await expect(price).toHaveText('16');
  await row.focus();
  const mutate = {
    click: () =>
      page
        .getByRole('button', { name: 'Server mutates prices' })
        .dispatchEvent('click'),
  };
  const refresh = {
    click: () =>
      page
        .getByRole('button', { name: 'Refresh', exact: true })
        .dispatchEvent('click'),
  };

  await mutate.click();
  await refresh.click();
  await expect(status).toHaveText('Refreshing\u2026');
  await expect(price).toHaveText('16');
  await expect(status).toHaveText('Refreshed (visible)');
  await expect(price).toHaveText('17');
  await expect(row).toBeFocused();

  await page.getByLabel('Refresh mode').selectOption('purge');
  await row.focus();
  await mutate.click();
  await refresh.click();
  await expect(status).toHaveText('Refreshed (purge)');
  await expect(price).toHaveText('18');
  await expect(row).toBeFocused();
  await expect(grid).toHaveJSProperty('scrollTop', 1200000);

  await mutate.click();
  await page
    .getByRole('button', { name: 'Invalidate rows 50,000-50,099' })
    .click();
  await expect(status).toHaveText('Range refreshed');
  await expect(price).toHaveText('19');

  await page.getByLabel('Refresh mode').selectOption('visible');
  await page
    .getByLabel('Display while refreshing')
    .selectOption('placeholders');
  await row.focus();
  await mutate.click();
  await refresh.click();
  await expect(
    grid.getByRole('gridcell', { name: 'Loading\u2026' }).first(),
  ).toBeVisible();
  await expect(status).toHaveText('Refreshed (visible)');
  await expect(price).toHaveText('20');
  await expect(row).toBeFocused();
});
