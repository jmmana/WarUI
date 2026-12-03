import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test.beforeEach(async ({ page }) => {
  await page.goto('/components/grid/GRID-A06-F03/');
});

test('renders the overscan demo with grid and readout', async ({ page }) => {
  await expect(page.getByRole('grid', { name: 'Demo grid' })).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Overscan readout' }),
  ).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Overscan readout' }),
  ).toContainText('Rows rendered:');
});

test('increasing row overscan adds more rendered rows', async ({ page }) => {
  const readout = page.getByRole('status', { name: 'Overscan readout' });

  // Read baseline at overscan=3
  const before = await readout.textContent();
  const beforeCount = Number(before?.match(/Rows rendered: (\d+)/)?.[1]);

  // Raise to overscan=15 via the slider
  const slider = page.getByLabel('Row overscan');
  // fill() already fires `input`; a second dispatchEvent crashes Firefox's content process.
  await slider.fill('15');

  const after = await readout.textContent();
  const afterCount = Number(after?.match(/Rows rendered: (\d+)/)?.[1]);

  expect(afterCount).toBeGreaterThan(beforeCount);
});

test('setting overscan to 0 renders only the visible rows', async ({ page }) => {
  const slider = page.getByLabel('Row overscan');
  await slider.fill('0');

  const readout = page.getByRole('status', { name: 'Overscan readout' });
  await expect(readout).toContainText('overscan 0 × 2 = 0 extra');
});

test('overscan outline highlights rows outside the viewport', async ({
  page,
}) => {
  // The outline checkbox is checked by default.
  const outline = page.getByLabel('Show overscan outline');
  await expect(outline).toBeChecked();
  // With overscan > 0, there must be rows with the amber background.
  const grid = page.getByRole('grid', { name: 'Demo grid' });
  const hasOverscanRows = await grid.evaluate((el) =>
    [...el.querySelectorAll('[role=row]')].some(
      (r) =>
        (r as HTMLElement).style.background.includes('rgba') ||
        (r as HTMLElement).style.background.includes('251'),
    ),
  );
  expect(hasOverscanRows).toBe(true);
});

test('unchecking the outline removes the overscan shading', async ({ page }) => {
  const outline = page.getByLabel('Show overscan outline');
  await outline.uncheck();

  const grid = page.getByRole('grid', { name: 'Demo grid' });
  const hasOverscanRows = await grid.evaluate((el) =>
    [...el.querySelectorAll('[role=row]')].some(
      (r) =>
        (r as HTMLElement).style.background.includes('rgba') ||
        (r as HTMLElement).style.background.includes('251'),
    ),
  );
  expect(hasOverscanRows).toBe(false);
});

test('switching to directional mode does not throw or break rendering', async ({
  page,
}) => {
  const modeSelect = page.getByLabel('Overscan mode');
  await modeSelect.selectOption('directional');
  await expect(page.getByRole('grid', { name: 'Demo grid' })).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Overscan readout' }),
  ).toContainText('Rows rendered:');
});

test('scrolling in directional mode keeps the grid stable', async ({ page }) => {
  const modeSelect = page.getByLabel('Overscan mode');
  await modeSelect.selectOption('directional');

  const grid = page.getByRole('grid', { name: 'Demo grid' });
  await grid.evaluate((el) => { el.scrollTop = 1000; });
  await expect(
    page.getByRole('status', { name: 'Overscan readout' }),
  ).toContainText('Rows rendered:');
});
