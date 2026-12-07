import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('a risky option adds a finding and announces the count', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F22/');
  await page.getByLabel('Formula guard off').check();
  await page.getByRole('button', { name: 'Run check' }).click();
  await expect(
    page.getByRole('status', { name: 'Check result' }),
  ).toContainText('1 finding');
  const list = page.getByRole('list', { name: 'Security findings' });
  await expect(list).toContainText('high');
  await expect(list).toContainText('WG-SEC-003');
  await expect(
    list.getByRole('link', { name: 'Docs for WG-SEC-003' }),
  ).toBeVisible();
});

test('strict without overrides has no findings, with an override it warns', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F22/');
  await page.getByLabel('Formula guard off').check();
  await page.getByRole('combobox', { name: /^Preset/u }).selectOption('strict');
  await page.getByRole('button', { name: 'Run check' }).click();
  await expect(
    page.getByRole('status', { name: 'Check result' }),
  ).toContainText('0 findings');
  await page.getByLabel('Explicit override').check();
  await page.getByRole('button', { name: 'Run check' }).click();
  await expect(
    page.getByRole('status', { name: 'Check result' }),
  ).toContainText('1 finding');
  await expect(page.getByText('Weakened:')).toBeVisible();
  await expect(
    page.getByRole('list', { name: 'Security findings' }),
  ).toContainText('WG-SEC-103');
});
