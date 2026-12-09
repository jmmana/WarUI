import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Space toggles a switch and announces the change', async ({ page }) => {
  await page.goto('/components/grid/GRID-A14-F07/');
  const sw = page.getByRole('switch', { name: 'Enabled: Dark mode' });
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await sw.focus();
  await sw.press('Space');
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByRole('status', { name: 'Last change' })).toContainText(
    'Dark mode, Enabled: true → false',
  );
  await expect(page.getByRole('status', { name: 'Announcement' })).toHaveText(
    'Enabled: not checked',
  );
});

test('tri-state checkbox cycles true, false, mixed', async ({ page }) => {
  await page.goto('/components/grid/GRID-A14-F07/');
  const box = page.getByRole('checkbox', { name: 'Beta: Dark mode' });
  await expect(box).toHaveAttribute('aria-checked', 'true');
  await box.focus();
  await box.press('Space');
  await expect(box).toHaveAttribute('aria-checked', 'false');
  await box.press('Space');
  await expect(box).toHaveAttribute('aria-checked', 'mixed');
  await box.press('Space');
  await expect(box).toHaveAttribute('aria-checked', 'true');
});

test('a click toggles only with single click on', async ({ page }) => {
  await page.goto('/components/grid/GRID-A14-F07/');
  const sw = page.getByRole('switch', { name: 'Enabled: Dark mode' });
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await page.getByLabel('Toggle on single click').check();
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'false');
});

test('custom true and false values are stored', async ({ page }) => {
  await page.goto('/components/grid/GRID-A14-F07/');
  await page.getByLabel('True value').fill('Y');
  await page.getByLabel('False value').fill('N');
  const sw = page.getByRole('switch', { name: 'Enabled: Dark mode' });
  await sw.focus();
  await sw.press('Space');
  await expect(page.getByRole('status', { name: 'Last change' })).toContainText(
    'Y → N',
  );
});
