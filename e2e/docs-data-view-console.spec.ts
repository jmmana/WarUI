import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('DATA-A14-F07 runs a method, refuses a bad value and lists its events', async ({
  page,
}) => {
  await page.goto('/components/data-view/DATA-A14-F07/');
  const console_ = page.getByRole('group', { name: 'Method console' });
  const method = console_.getByLabel('Method');
  await expect(method).toHaveValue('scrollToIndex');
  await method.selectOption('selectKeys');
  const keys = console_.locator('textarea').first();
  const status = console_.getByRole('status');
  await keys.fill('nope');
  await console_.getByRole('button', { name: 'Run' }).click();
  await expect(status).toHaveText('Not run: keys must be JSON');
  await keys.fill('[2, 3]');
  await console_.getByRole('button', { name: 'Run' }).click();
  await expect(status).toHaveText('Returned 2');
  await expect(
    console_.getByRole('list', { name: 'Events sent' }),
  ).toContainText('war-selection-change');
});

test('DATA-A14-F07 focusIndex moves the real focus', async ({ page }) => {
  await page.goto('/components/data-view/DATA-A14-F07/');
  const console_ = page.getByRole('group', { name: 'Method console' });
  await console_.getByLabel('Method').selectOption('focusIndex');
  await console_.getByLabel('index', { exact: true }).fill('7');
  await console_.getByRole('button', { name: 'Run' }).click();
  await expect(page.locator('war-data-view [data-key="7"]')).toBeFocused();
});
