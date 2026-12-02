import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('localizes announcements and cancels messages in beforeAnnounce', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A23-F12/');
  const log = page.getByRole('log', { name: 'Announcement log' });
  await page.getByRole('button', { name: 'Sort by name' }).click();
  await expect(log).toContainText('Name, sorted ascending');
  await page.getByLabel('Locale').selectOption('de');
  await page.getByRole('button', { name: 'Sort by name' }).click();
  await expect(log).toContainText('Name, aufsteigend sortiert');
  await page.getByLabel('Custom message').fill('skip this one');
  await page.getByRole('button', { name: 'Announce custom message' }).click();
  await expect(log.locator('s')).toHaveText('skip this one');
  await page.getByLabel('Disable announcer').check();
  await page.getByRole('button', { name: 'Select two rows' }).click();
  await expect(log).toContainText('disabled');
});
