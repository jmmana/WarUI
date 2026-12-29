/** DATE-A14-F08 and F09: the range band in a right-to-left picker, from the public entry. */
import { expect, test, type Page } from '@playwright/test';

const PICKER = 'war-date-time-picker';
const day = (page: Page, value: string) => page.locator(`${PICKER} [data-day="2024-05-${value}"]`);

async function mount(page: Page, props: Record<string, unknown>) {
  await page.clock.setFixedTime(new Date('2024-05-15T12:00:00'));
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  await page.evaluate(async (options) => {
    await customElements.whenDefined('war-date-time-picker');
    const el = document.createElement('war-date-time-picker');
    el.setAttribute('dir', 'rtl');
    Object.assign(el, { mode: 'date', selection: 'range', display: 'inline', ...options });
    document.body.replaceChildren(el);
  }, props);
  await expect(day(page, '13')).toBeVisible();
}

/** Fill, then the radius of the two right and the two left corners. */
const look = (page: Page, value: string) =>
  day(page, value).evaluate((cell) => {
    const style = getComputedStyle(cell);
    const clear = ['rgba(0, 0, 0, 0)', 'transparent'].includes(style.backgroundColor);
    return [clear ? 'clear' : 'filled', parseFloat(style.borderTopRightRadius) > 0, parseFloat(style.borderTopLeftRadius) > 0];
  });

test('F08 the band mirrors and one day is round', async ({ page }) => {
  await mount(page, { defaultRangeValue: { start: '2024-05-08', end: '2024-05-22' } });
  await expect.poll(() => look(page, '09')).toEqual(['filled', false, false]);
  expect(await look(page, '08')).toEqual(['filled', true, false]);
  expect(await look(page, '22')).toEqual(['filled', false, true]);
  expect((await day(page, '08').boundingBox())!.x).toBeGreaterThan((await day(page, '09').boundingBox())!.x);
  await mount(page, { defaultRangeValue: { start: '2024-05-08', end: '2024-05-08' } });
  await expect.poll(() => look(page, '08')).toEqual(['filled', true, true]);
});

test('F09 the preview follows pointer and keys, and ends', async ({ page }) => {
  await mount(page, { defaultRangeValue: { start: '2024-05-14', end: '' } });
  const previewed = () => page.locator(`${PICKER} [data-preview]`).evaluateAll((cells) => cells.map((c) => c.getAttribute('data-day')!.slice(8)));
  await day(page, '16').hover();
  await expect.poll(previewed).toEqual(['15', '16']);
  await expect.poll(() => look(page, '15')).toEqual(['filled', false, false]);
  await day(page, '12').hover();
  await expect.poll(previewed).toEqual(['12', '13']);
  await expect.poll(() => look(page, '14')).toEqual(['filled', false, true]);
  await page.mouse.move(1, 700);
  await expect.poll(previewed).toEqual([]);
  // The roving day is today, the 15th; the left arrow goes on to the 16th.
  await page.locator(`${PICKER} [data-day][tabindex="0"]`).focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(previewed).toEqual(['15', '16']);
  await page.keyboard.press('Escape');
  await expect.poll(previewed).toEqual([]);
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true });
  test('F09 a tapped start previews nothing', async ({ page }) => {
    await mount(page, {});
    await day(page, '14').tap();
    await expect(day(page, '14')).toHaveAttribute('data-range', 'start');
    await expect(page.locator(`${PICKER} [data-preview]`)).toHaveCount(0);
  });
});
