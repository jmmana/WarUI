import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('profiles a scripted scroll and reports frame statistics', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/components/grid/GRID-A28-F05/');
  await page.getByLabel('Run duration (s)').fill('2');
  await page.getByRole('button', { name: 'Run profile', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Stop' })).toBeEnabled();
  await expect(
    page.getByText(/Profile (complete|invalid)/).first(),
  ).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(/Frame time p50/).first()).toBeVisible();
  await expect(
    page.getByRole('table', { name: 'Frame time histogram' }),
  ).toBeVisible();
});

test('asks for confirmation under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components/grid/GRID-A28-F05/');
  await page.getByRole('button', { name: 'Run profile', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel scrolling' }).click();
  await expect(page.getByText('Profile cancelled').first()).toBeVisible();
});
