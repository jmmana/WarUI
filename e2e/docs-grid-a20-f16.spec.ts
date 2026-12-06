import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('logs lifecycle events with a progressbar, and block cancels', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F16/');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const log = page.getByRole('log', { name: 'Export log' });
  await expect(log).toContainText('exportComplete rowCount=2000');
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  await page.getByLabel('Simulate non-admin').check();
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(log).toContainText('header: id,amount');
  await page.getByLabel('Block export').check();
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(log).toContainText('exportError reason=cancelled');
});

test('the cancel button aborts a running export', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F16/');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel export' }).click();
  await expect(page.getByRole('log', { name: 'Export log' })).toContainText('exportError reason=aborted');
});
