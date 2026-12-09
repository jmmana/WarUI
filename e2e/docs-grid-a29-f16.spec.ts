import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const url = '/components/grid/GRID-A29-F16/';

test('nothing is stored while persistence is off', async ({ page }) => {
  await page.goto(url);
  const inspector = page.getByLabel('Storage inspector');
  await expect(inspector).toContainText('Storage is empty.');
  await page.getByLabel('Patient name filter').click();
  await page.getByLabel('Patient name filter').pressSequentially('x');
  await expect(inspector).toContainText('Storage is empty.');
});

test('filter value is absent by default and present when included', async ({
  page,
}) => {
  await page.goto(url);
  await page.getByLabel('Enable persistence').check();
  const inspector = page.getByLabel('Storage inspector');
  await expect(inspector).toContainText('warui-demo-f16:patients');
  await expect(inspector).not.toContainText('Jane Patient');
  await expect(inspector).not.toContainText('p-1042');
  await page.getByLabel('Include filter values').check();
  await expect(inspector).toContainText('Jane Patient');
});

test('purge empties the inspector and announces it', async ({ page }) => {
  await page.goto(url);
  await page.getByLabel('Enable persistence').check();
  const inspector = page.getByLabel('Storage inspector');
  await expect(inspector).toContainText('warui-demo-f16:patients');
  await page.getByRole('button', { name: 'Purge saved state' }).click();
  await expect(inspector).toContainText('Storage is empty.');
  await expect(page.getByRole('status', { name: 'Save result' })).toContainText(
    'purged',
  );
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(
    browserName === 'firefox',
    'Firefox on Linux crashes in the axe scan; Chromium and WebKit still run it.',
  );
  await page.goto(url);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
