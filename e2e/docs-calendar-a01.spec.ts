import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const root = (page: import('@playwright/test').Page) => page.locator('.war-calendar').first();

test('CALE-A01-F04 fixed size matches the configured box in a real browser', async ({ page }) => {
  await page.goto('/components/calendar/CALE-A01-F04/');
  const box = await root(page).boundingBox();
  expect(box?.width).toBeCloseTo(600, 0);
  expect(box?.height).toBeCloseTo(400, 0);
  await page.getByLabel('width').fill('800');
  await expect.poll(async () => (await root(page).boundingBox())?.width).toBeCloseTo(800, 0);
});

test('CALE-A01-F12 column headers stay pinned while the body scrolls', async ({ page }) => {
  await page.goto('/components/calendar/CALE-A01-F12/');
  const body = page.locator('.war-calendar__body').first();
  await body.evaluate((el) => (el.scrollTop = 300));
  const head = page.locator('[data-colhead]').first();
  const bodyTop = (await body.boundingBox())?.y ?? 0;
  await expect.poll(async () => Math.abs(((await head.boundingBox())?.y ?? 0) - bodyTop)).toBeLessThan(1);
  await expect(body).toHaveClass(/war-calendar__body--scrolled/);
});

test('CALE-A01-F24 layout runs when the hidden tab opens', async ({ page }) => {
  await page.goto('/components/calendar/CALE-A01-F24/');
  const log = page.getByRole('list', { name: 'Event log' });
  await expect(log).toContainText('layoutdeferred');
  await page.getByRole('button', { name: 'Switch tabs' }).click();
  await expect(log).toContainText('firstpaint');
  await expect(page.locator('.war-calendar table').first()).toBeVisible();
  expect((await root(page).boundingBox())?.height).toBeGreaterThan(100);
});

test('CALE-A01-F26 print preview has no scrollable overflow and restores', async ({ page }) => {
  await page.goto('/components/calendar/CALE-A01-F26/');
  const body = page.locator('.war-calendar__body').first();
  const fixedHeight = (await root(page).boundingBox())?.height ?? 0;
  await page.getByLabel('Preview print layout').check();
  await expect
    .poll(async () => body.evaluate((el) => el.scrollHeight <= el.clientHeight + 1))
    .toBe(true);
  await page.getByLabel('Preview print layout').uncheck();
  await expect.poll(async () => (await root(page).boundingBox())?.height).toBeCloseTo(fixedHeight, 0);
});

test('CALE-A01-F19 measure-then-show never paints an unmeasured frame', async ({ page }) => {
  await page.goto('/components/calendar/CALE-A01-F19/');
  await page.getByRole('button', { name: 'Reload demo' }).click();
  const frames = page.getByRole('list', { name: 'First frames' });
  await expect(frames.locator('li')).toHaveCount(5);
  await expect(frames).not.toContainText('not measured');
  await expect(frames).not.toContainText('hidden');
});
