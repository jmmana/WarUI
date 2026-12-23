import { expect, test, type Page } from '@playwright/test';

/** A date picker in scroll mode with a range of 19 months. */
async function mount(page: Page, attributes = 'display="inline"') {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(async (extra) => {
    await customElements.whenDefined('war-date-time-picker');
    document.body.innerHTML = `<war-date-time-picker mode="date" scroll-mode time-zone="UTC"
      default-value="2024-03-15" min="2023-06-01" max="2024-12-31" label="Day" ${extra}></war-date-time-picker>`;
    Object.assign(document.querySelector('war-date-time-picker')!, {
      virtualize: true,
      stickyMonthHeaders: true,
    });
  }, attributes);
}

/** Reads the list: months in the DOM, the month at the top and its title's place. */
const read = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector('war-date-time-picker')!.shadowRoot!;
    // The panel loads after the element does: nothing to read until then.
    const list = root.querySelector('.months') ?? root.host;
    const box = list.getBoundingClientRect();
    const months = [...list.querySelectorAll('.month')];
    const top = months.find((m) => m.getBoundingClientRect().bottom > box.top + 1);
    const title = top?.querySelector('.month-title');
    const active = root.activeElement;
    const cell = active?.getBoundingClientRect();
    return {
      months: months.length,
      top: title?.textContent?.trim(),
      titleAt: title && Math.round(title.getBoundingClientRect().top - box.top),
      focus: active?.getAttribute('data-day'),
      inView: !!cell && cell.top >= box.top - 1 && cell.bottom <= box.bottom + 1,
    };
  });

const scroll = (page: Page, to: number) =>
  page.evaluate((top) => {
    document
      .querySelector('war-date-time-picker')!
      .shadowRoot!.querySelector('.months')!.scrollTop = top;
  }, to);

const atTop = (page: Page, month: string) =>
  expect
    .poll(async () => {
      const state = await read(page);
      return [state.top, state.titleAt];
    })
    .toEqual([month, 0]);

test('opens on the selected month with few months in the page', async ({ page }) => {
  await mount(page);
  await atTop(page, 'March 2024');
  expect((await read(page)).months).toBeLessThanOrEqual(5);
});

test('stops at the min and max months and keeps the header stuck', async ({ page }) => {
  await mount(page);
  await atTop(page, 'March 2024');
  await scroll(page, 0);
  await atTop(page, 'June 2023');
  await scroll(page, 100);
  await atTop(page, 'June 2023');
  await scroll(page, 100_000);
  await expect.poll(async () => (await read(page)).top).toBe('November 2024');
  await expect(page.locator('.month-title').last()).toHaveText('December 2024');
  expect((await read(page)).months).toBeLessThanOrEqual(5);
});

test('scrollToMonth puts the month header at the top', async ({ page }) => {
  await mount(page);
  await atTop(page, 'March 2024');
  await page.evaluate(() =>
    (
      document.querySelector('war-date-time-picker') as unknown as {
        scrollToMonth(day: string): void;
      }
    ).scrollToMonth('2024-09-20'),
  );
  await atTop(page, 'September 2024');
});

test('arrow keys cross months and keep the day in view', async ({ page }) => {
  await mount(page);
  await atTop(page, 'March 2024');
  await page.locator('[data-day="2024-03-15"]').first().focus();
  for (const [key, count, day] of [
    ['ArrowDown', 8, '2024-05-10'],
    ['ArrowUp', 16, '2024-01-19'],
    ['PageDown', 1, '2024-02-19'],
    ['Shift+PageUp', 1, '2023-06-01'], // stops at min
  ] as const) {
    for (let step = 0; step < count; step += 1) {
      await page.keyboard.press(key);
      await page.waitForTimeout(60);
    }
    await expect.poll(async () => (await read(page)).focus, key).toBe(day);
    await expect.poll(async () => (await read(page)).inView, key).toBe(true);
  }
});

test('a popup opens on the selected month every time', async ({ page }) => {
  await mount(page, '');
  const show = () =>
    page.evaluate(() =>
      (document.querySelector('war-date-time-picker') as unknown as { show(): void }).show(),
    );
  await show();
  await atTop(page, 'March 2024');
  await scroll(page, 0);
  await atTop(page, 'June 2023');
  await page.keyboard.press('Escape');
  await show();
  await atTop(page, 'March 2024');
});

test('a two century range: ends, jumps and a small page', async ({ page }) => {
  await mount(page);
  await page.evaluate(() =>
    Object.assign(document.querySelector('war-date-time-picker')!, {
      virtualize: false,
      min: '1900-01-01',
      max: '2100-12-31',
    }),
  );
  await atTop(page, 'March 2024');
  expect((await read(page)).months).toBeLessThanOrEqual(5);
  await scroll(page, 0);
  await atTop(page, 'January 1900');
  await scroll(page, 10_000_000);
  await expect(page.locator('.month-title').last()).toHaveText('December 2100');
  // The browser kept the whole height: 2412 months of 288px.
  const height = await page.evaluate(
    () =>
      document
        .querySelector('war-date-time-picker')!
        .shadowRoot!.querySelector('.months')!.scrollHeight,
  );
  expect(height).toBe(2412 * 288);
  await page.evaluate(() =>
    (
      document.querySelector('war-date-time-picker') as unknown as {
        scrollToMonth(day: string): void;
      }
    ).scrollToMonth('1985-06-15'),
  );
  await atTop(page, 'June 1985');
  expect((await read(page)).months).toBeLessThanOrEqual(5);
});
