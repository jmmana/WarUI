import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('groups by drag and keyboard, reorders chips and ignores disabled columns', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A16-F03/');
  const toolbar = page.getByRole('toolbar', { name: 'Group columns' });
  await expect(toolbar).toContainText('Drag ticket columns here');
  await page
    .getByRole('button', { name: 'Group by Priority', exact: true })
    .dragTo(toolbar);
  await expect(
    toolbar.getByRole('button', { name: 'Grouped by Priority, level 1' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Group by Assignee', exact: true })
    .press('Enter');
  await toolbar
    .getByRole('button', { name: 'Grouped by Assignee, level 2' })
    .press('Control+ArrowLeft');
  const assignee = toolbar.getByRole('button', {
    name: 'Grouped by Assignee, level 1',
  });
  await expect(assignee).toBeFocused();
  await assignee.press('Delete');
  const log = page
    .getByRole('log', { name: 'Grouping events' })
    .getByRole('listitem');
  await expect(log).toHaveText([
    '["Priority"]',
    '["Priority","Assignee"]',
    '["Assignee","Priority"]',
    '["Priority"]',
  ]);
  await page
    .getByRole('button', { name: 'Group by Status', exact: true })
    .dragTo(toolbar);
  await expect(log).toHaveCount(4);
  await page.getByLabel('Show group panel').uncheck();
  await expect(toolbar).toHaveCount(0);
});

test('accepts a long-press touch drop', async ({ page }) => {
  await page.goto('/components/grid/GRID-A16-F03/');
  const toolbar = page.getByRole('toolbar', { name: 'Group columns' });
  const priority = page.getByRole('button', {
    name: 'Group by Priority',
    exact: true,
  });
  await priority.scrollIntoViewIfNeeded();
  const target = await toolbar.boundingBox();
  const source = await priority.boundingBox();
  if (!target || !source) throw new Error('Expected visible panel and column');
  const pointer = {
    pointerId: 1,
    pointerType: 'touch',
    isPrimary: true,
    bubbles: true,
    composed: true,
  };
  await priority.dispatchEvent('pointerdown', {
    ...pointer,
    clientX: source.x + 5,
    clientY: source.y + 5,
  });
  await new Promise((resolve) => setTimeout(resolve, 400));
  await priority.dispatchEvent('pointerup', {
    ...pointer,
    clientX: target.x + 10,
    clientY: target.y + 10,
  });
  await expect(
    toolbar.getByRole('button', { name: 'Grouped by Priority, level 1' }),
  ).toBeVisible();
});
