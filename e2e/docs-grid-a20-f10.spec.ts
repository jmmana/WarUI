import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('flattens grouped headers with the chosen separator', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F10/');
  await page.getByLabel('Flatten separator').fill(' > ');
  await page.getByRole('button', { name: 'Export grouped headers' }).click();
  await expect(page.getByRole('log', { name: 'Export log' })).toContainText('Q1 > Amount,Q1 > Margin');
  await page.getByLabel('Header group mode').selectOption('repeat');
  await page.getByRole('button', { name: 'Export grouped headers' }).click();
  await expect(page.getByRole('log', { name: 'Export log' })).toContainText(',Q1,Q1,');
});

test('merges the group cell in XLSX', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F10/');
  await page.getByLabel('Format').selectOption('xlsx');
  await page.getByLabel('Header group mode').selectOption('merge');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export grouped headers' }).click();
  const file = await pending;
  expect((await readFile(await file.path())).toString()).toContain('<mergeCell ref="C1:D1"/>');
});
