/** DATE-A14-F04, F05, F07, F10, F12 and F14: sides and digits, from the public entry. */
import { expect, test, type Page } from '@playwright/test';

const PICKER = 'war-date-time-picker';
const part = (page: Page, name: string) => page.locator(`${PICKER} [part~="${name}"]`).first();
const left = async (page: Page, name: string) => (await part(page, name).boundingBox())!.x;

async function mount(page: Page, dir: 'rtl' | 'ltr', props: Record<string, unknown>) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  await page.evaluate(
    async ([direction, options]) => {
      await customElements.whenDefined('war-date-time-picker');
      const el = document.createElement('war-date-time-picker');
      el.setAttribute('dir', direction as string);
      Object.assign(el, { mode: 'date', defaultValue: '2024-05-15', ...(options as object) });
      document.body.style.padding = '8rem';
      document.body.replaceChildren(el);
    },
    [dir, props] as const,
  );
  await expect(part(page, props['display'] === 'popup' ? 'base' : 'panel')).toBeVisible();
}

test('F04 the arrows swap sides and a replacement arrow turns', async ({ page }) => {
  await mount(page, 'rtl', { display: 'inline', icons: { previous: '←', next: '→' } });
  expect(await left(page, 'previous')).toBeGreaterThan(await left(page, 'next'));
  await expect(part(page, 'previous')).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)');
  await mount(page, 'ltr', { display: 'inline', icons: { previous: '←', next: '→' } });
  expect(await left(page, 'previous')).toBeLessThan(await left(page, 'next'));
  await expect(part(page, 'previous')).toHaveCSS('transform', 'none');
});

test('F05 the header starts on the locale day, on the right', async ({ page }) => {
  await mount(page, 'rtl', { display: 'inline', locale: 'fa-IR', firstDayOfWeek: 'locale' });
  const first = page.locator(`${PICKER} [data-day]`).first();
  await expect.poll(async () => new Date((await first.getAttribute('data-day'))!).getUTCDay()).toBe(6);
  const second = page.locator(`${PICKER} [data-day]`).nth(1);
  expect((await first.boundingBox())!.x).toBeGreaterThan((await second.boundingBox())!.x);
});

test('F07 start placement opens from the reading start', async ({ page }) => {
  for (const dir of ['rtl', 'ltr'] as const) {
    await mount(page, dir, { display: 'popup', placement: 'bottom-start' });
    await part(page, 'trigger').click();
    await expect(part(page, 'popup')).toBeVisible();
    const host = (await page.locator(PICKER).boundingBox())!;
    await expect
      .poll(async () => {
        const popup = (await part(page, 'popup').boundingBox())!;
        return Math.abs(Math.round(dir === 'rtl' ? popup.x + popup.width - host.x - host.width : popup.x - host.x));
      })
      .toBe(0);
  }
});

test('F07 left and right are still honoured, as 2.0.0 published them', async ({ page }) => {
  for (const [dir, side] of [['rtl', 'left'], ['ltr', 'left'], ['rtl', 'right'], ['ltr', 'right']] as const) {
    await mount(page, dir, { display: 'popup', placement: side });
    await page.evaluate(() => (document.body.style.padding = '8rem 32rem'));
    await part(page, 'trigger').click();
    await expect(part(page, 'popup')).toBeVisible();
    await expect
      .poll(async () => {
        const host = (await page.locator(PICKER).boundingBox())!;
        const popup = (await part(page, 'popup').boundingBox())!;
        return side === 'left' ? popup.x + popup.width <= host.x : popup.x >= host.x + host.width;
      }, `${dir} ${side}`)
      .toBe(true);
  }
});

test('F10 the tokens change the start side only', async ({ page }) => {
  for (const [dir, start, end] of [['rtl', 'padding-right', 'padding-left'], ['ltr', 'padding-left', 'padding-right']] as const) {
    await mount(page, dir, { display: 'inline' });
    const cell = page.locator(`${PICKER} [data-day]`).first();
    const before = await cell.evaluate((el, side) => getComputedStyle(el).getPropertyValue(side), end);
    await page.locator(PICKER).evaluate((el) => el.style.setProperty('--war-dp-cell-padding-inline-start', '13px'));
    await expect(cell).toHaveCSS(start, '13px');
    await expect(cell).toHaveCSS(end, before);
  }
});

test('F12 the value is shown and typed in the digits of the locale', async ({ page }) => {
  await mount(page, 'rtl', { display: 'popup', locale: 'ar-EG', numberingSystem: 'locale', inputMode: 'freeText', valueType: 'plain-date' });
  const input = page.locator(`${PICKER} input`).first();
  await expect(input).toHaveValue(/[٠-٩]/);
  await page.locator(PICKER).evaluate((el) =>
    el.addEventListener('war-value-change', (event) => (el.dataset['committed'] = String((event as CustomEvent<{ value: unknown }>).detail.value))),
  );
  await input.fill('٢٠٢٤-٠٥-٢٠');
  await input.press('Enter');
  await expect(page.locator(PICKER)).toHaveAttribute('data-committed', '2024-05-20');
});

test('F14 the buttons and slots follow the reading direction', async ({ page }) => {
  for (const dir of ['rtl', 'ltr'] as const) {
    for (const position of ['end', 'start'] as const) {
      await mount(page, dir, { display: 'popup', clearable: true, triggerPosition: position });
      const atLeft = (await left(page, 'trigger')) < (await left(page, 'input'));
      expect(atLeft, `${dir} ${position}`).toBe(dir === 'rtl' ? position === 'end' : position === 'start');
    }
  }
});
