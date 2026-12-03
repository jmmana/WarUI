import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows the AST, rejects unsafe input and limits depth', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A13-F02/');
  const status = page.getByRole('status', { name: 'Parse result' });
  const tree = page.getByRole('tree', { name: 'Formula AST' });
  await expect(status).toHaveText('Valid formula');
  await expect(tree).toContainText('Call SUM');
  await page.getByLabel('Show token stream').check();
  await expect(page.getByRole('list', { name: 'Token stream' })).toContainText(
    'SUM',
  );
  const depth = page.getByLabel('Maximum AST depth');
  await depth.fill('2');
  await depth.press('Tab');
  await expect(status).toContainText('too complex');
  await depth.fill('32');
  await depth.press('Tab');
  const input = page.getByLabel('Formula', { exact: true });
  await input.fill("=constructor.constructor('alert(1)')()");
  await expect(status).toContainText('#NAME?');
  await input.fill('=-2^2');
  await expect(status).toHaveText('Valid formula');
  await expect(tree).toContainText('Binary ^');
});
