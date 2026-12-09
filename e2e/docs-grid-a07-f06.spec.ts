import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('keeps order and calendar days while the time zone changes', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F06/');
  const rows = page.getByRole('grid', { name: 'Event log' }).getByRole('row');
  await expect(page.getByRole('grid', { name: 'Event log' })).toHaveAttribute('aria-rowcount', '501');
  await expect(rows.nth(1)).toContainText('Backup');
  await expect(rows.nth(4)).toContainText('Invalid date');
  const dayCell = rows.nth(1).getByRole('gridcell').nth(2).locator('span').first();
  const before = await dayCell.textContent();
  const timeCell = rows.nth(1).getByRole('gridcell').nth(1).locator('span').first();
  const utcText = await timeCell.textContent();
  await page.getByLabel('Time zone').selectOption('Asia/Tokyo');
  await expect(rows.nth(1)).toContainText('Backup');
  await expect(rows.nth(2)).toContainText('Deploy');
  await expect(rows.nth(3)).toContainText('Alert');
  await expect(timeCell).not.toHaveText(utcText ?? '');
  await expect(dayCell).toHaveText(before ?? '');
  await expect(timeCell).toHaveAttribute(
    'data-value',
    '2024-03-09T23:45:00.000Z',
  );
});

test('shows relative text with the absolute time as a tooltip', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F06/');
  await page.getByLabel('Show relative time').check();
  const rows = page.getByRole('grid', { name: 'Event log' }).getByRole('row');
  const cell = rows.nth(1).getByRole('gridcell').nth(1).locator('span').first();
  await expect(cell).toContainText(/ago|in /);
  await expect(cell).toHaveAttribute('title', /\d/);
});
