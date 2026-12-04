import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('batched WarEmptyState updates produce a measured timing and final message', async ({
  page,
}) => {
  await page.goto('/components/empty-state/EMPT-A09-F01/');
  const demo = page.locator('[data-demo]');
  await demo.getByRole('button', { name: 'Run burst' }).click();
  await expect(demo.getByRole('heading', { name: 'Update 100' })).toBeVisible();
  await expect(demo.locator('output')).toContainText('frameIntervalMs');
});

test('WarEmptyState preserves the last good content and retries after a fault', async ({
  page,
}) => {
  await page.goto('/components/empty-state/EMPT-A09-F07/');
  const demo = page.locator('[data-demo]');
  await demo.getByRole('button', { name: 'Inject failure' }).click();
  await expect(demo.getByRole('heading', { name: 'Welcome' })).toBeVisible();
  await expect(demo.getByRole('alert')).toContainText(
    'Content could not be updated',
  );
  await demo.getByRole('button', { name: 'Retry content update' }).click();
  await expect(demo.getByRole('heading', { name: 'Recovered' })).toBeVisible();
  await expect(demo.getByRole('alert')).toHaveCount(0);
});

test('WarEmptyState adapts across a real resize breakpoint', async ({
  page,
}) => {
  await page.goto('/components/empty-state/EMPT-A09-F09/');
  const demo = page.locator('[data-demo]');
  await expect(demo.locator('war-empty-state section')).toHaveClass('compact');
  await page
    .getByRole('spinbutton', { name: 'Container width (px)' })
    .fill('440');
  await expect(demo.locator('war-empty-state section')).not.toHaveClass(
    'compact',
  );
  await expect(demo.getByRole('heading', { name: 'Welcome' })).toBeVisible();
});

test('WarEmptyState diagnostics remain hidden until enabled', async ({
  page,
}) => {
  await page.goto('/components/empty-state/EMPT-A09-F12/');
  const demo = page.locator('[data-demo]');
  await expect(demo.getByRole('heading', { name: 'No items' })).toBeVisible();
  await expect(demo.locator('output')).toBeEmpty();
  await page.getByRole('checkbox', { name: 'Show diagnostics' }).check();
  await expect(demo.locator('output')).toContainText('duration');
  await page
    .getByRole('combobox', { name: 'Reference state' })
    .selectOption('invalid');
  await expect(
    demo.getByRole('heading', { name: 'Data could not be read' }),
  ).toBeVisible();
});
