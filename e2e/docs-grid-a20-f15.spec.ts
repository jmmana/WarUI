import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('logs blob details, string text and rejects string for xlsx', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F15/');
  const log = page.getByRole('log', { name: 'Export log' });
  await page.getByRole('button', { name: 'Export' }).click();
  await expect(log).toContainText('text/csv;charset=utf-8');
  await expect(log).toContainText('size=');
  await page.getByLabel('Output').selectOption('string');
  await page.getByRole('button', { name: 'Export' }).click();
  await expect(log).toContainText('Region');
  await page.getByLabel('Format').selectOption('xlsx');
  await page.getByRole('button', { name: 'Export' }).click();
  await expect(log).toContainText('not available for the binary "xlsx" format');
});

test('download output saves the file', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F15/');
  await page.getByLabel('Output').selectOption('download');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export' }).click();
  expect((await pending).suggestedFilename()).toBe('upload.csv');
});
