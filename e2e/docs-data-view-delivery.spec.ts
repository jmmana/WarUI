import { deflateRawSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

async function openExample(page: Page, id: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`/components/data-view/${id}/`);
  await expect(page.locator('war-data-view [data-war-row]').first()).toBeVisible();
  return errors;
}

test('DATA-A14-F01 a control changes the live list', async ({ page }) => {
  const errors = await openExample(page, 'DATA-A14-F01');
  await page.locator('select[name="density"]').selectOption('compact');
  await expect(page.getByText('density set to compact')).toBeVisible();
  expect(errors).toEqual([]);
});

test('DATA-A14-F02 the source follows the controls', async ({ page }) => {
  const errors = await openExample(page, 'DATA-A14-F02');
  await page.locator('select[name="density"]').selectOption('compact');
  await page.getByRole('tab', { name: 'Example', exact: true }).click();
  await expect(page.locator('#example')).toContainText('compact');
  expect(errors).toEqual([]);
});

test('DATA-A14-F05 a link with unusable entries names them', async ({ page }) => {
  const state = deflateRawSync(
    JSON.stringify({
      v: 1,
      density: 'compact',
      sort: [null, { field: 'secret', direction: 'asc' }],
      selected: [{ id: 1 }, 2],
    }),
  ).toString('base64url');
  const errors = await openExample(page, `DATA-A14-F05`);
  await page.goto(`/components/data-view/DATA-A14-F05/?state=${state}`);
  await expect(page.getByText('ignored sort: null')).toBeVisible();
  await expect(page.locator('war-data-view [data-war-row][data-key="2"]')).toHaveAttribute(
    'aria-selected',
    'true',
  );
  expect(errors).toEqual([]);
});

test('DATA-A14-F14 a step of the commands runs', async ({ page }) => {
  const errors = await openExample(page, 'DATA-A14-F14');
  await page.getByRole('button', { name: 'Run next step' }).click();
  await expect(page.getByRole('list', { name: 'Command log' })).toContainText('(done)');
  expect(errors).toEqual([]);
});

test('DATA-A14-F21 the full script makes no request', async ({ page }) => {
  const errors = await openExample(page, 'DATA-A14-F21');
  await page.getByRole('button', { name: 'Run full interaction script' }).click();
  await expect(page.getByText('Outbound requests: 0')).toBeVisible();
  expect(errors).toEqual([]);
});
