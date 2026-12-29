/** DATE-A15: right-to-left geometry of every view (F26) and the functions of the issue, from the public entry. */
import { expect, test, type Page } from '@playwright/test';

const PICKER = 'war-date-time-picker';

async function mount(page: Page, props: Record<string, unknown>, dir: 'rtl' | 'ltr' = 'rtl') {
  await page.clock.setFixedTime(new Date('2024-05-15T12:00:00'));
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  await page.evaluate(
    async ([direction, options]) => {
      await customElements.whenDefined('war-date-time-picker');
      const el = document.createElement('war-date-time-picker');
      el.setAttribute('dir', direction as string);
      Object.assign(el, { mode: 'date', defaultValue: '2024-05-15', display: 'inline', ...(options as object) });
      document.body.style.padding = '2rem';
      document.body.replaceChildren(el);
      await el.updateComplete;
    },
    [dir, props] as const,
  );
}

const lefts = (page: Page, query: string) =>
  page.locator(`${PICKER} ${query}`).evaluateAll((nodes) => nodes.slice(0, 2).map((node) => node.getBoundingClientRect().left));

const VIEWS: [string, Record<string, unknown>, string][] = [
  ['day', {}, '[data-day]'],
  ['month', { startView: 'month' }, '[role=gridcell]'],
  ['year', { startView: 'year' }, '[role=gridcell]'],
  ['decade', { startView: 'decade', maxView: 'decade' }, '[role=gridcell]'],
  ['time', { mode: 'time', defaultValue: '10:30' }, '[role=listbox]'],
  ['range', { selection: 'range', defaultValue: null, defaultRangeValue: { start: '2024-05-06', end: '2024-05-19' } }, '[data-day]'],
  ['multi-month', { numberOfMonths: 2 }, '.month'],
  ['disabled', { disabled: true }, '[data-day]'],
  ['compact', { density: 'compact' }, '[data-day]'],
];

for (const locale of ['ar-EG', 'he-IL', 'fa-IR'])
  test(`F26 every view reads from the right in rtl and from the left in ltr (${locale})`, async ({ page }) => {
    for (const [view, props, query] of VIEWS) {
      for (const dir of ['rtl', 'ltr'] as const) {
        await mount(page, { ...props, locale }, dir);
        await expect
          .poll(async () => {
            const [first, second] = await lefts(page, query);
            return first !== undefined && second !== undefined && first > second;
          }, `${view} ${dir}`)
          .toBe(dir === 'rtl');
      }
    }
  });

test('F11 and F13 arrows follow the screen in grids and segments', async ({ page }) => {
  await mount(page, {});
  await page.locator(`${PICKER} [data-day="2024-05-15"]`).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator(`${PICKER} [data-day="2024-05-16"]`)).toBeFocused();
  await mount(page, { display: 'popup', segmentedInput: true, locale: 'ar-EG' });
  const segments = page.locator(`${PICKER} [part=segment]`);
  await segments.nth(1).focus();
  const start = (await segments.nth(1).boundingBox())!.x;
  await page.keyboard.press('ArrowRight');
  await expect
    .poll(() => page.locator(PICKER).evaluate((el) => el.shadowRoot!.activeElement!.getBoundingClientRect().x))
    .toBeGreaterThan(start);
});

test('F04, F05, F16 popup placement, direction and isolation', async ({ page }) => {
  await mount(page, { display: 'popup', observeDirection: true, locale: 'he-IL', bidiIsolation: 'unicode' });
  await page.locator(PICKER).evaluate((el) =>
    el.addEventListener('war-placement-change', (event) => (el.dataset['side'] = (event as CustomEvent<{ physical: string }>).detail.physical)),
  );
  // Room on the left of the field: without it the popup flips to stay on the screen.
  await page.locator(PICKER).evaluate((el) => (el.style.marginLeft = '30rem'));
  const input = page.locator(`${PICKER} input`);
  await expect.poll(() => input.inputValue()).toContain('\u2068');
  await page.locator(`${PICKER} [part=trigger]`).click();
  await expect(page.locator(`${PICKER} [part=popup]`)).toHaveAttribute('dir', 'rtl');
  await expect(page.locator(`${PICKER} [part=popup]`)).toHaveAttribute('lang', 'he-IL');
  await expect(page.locator(PICKER)).toHaveAttribute('data-side', /-right$/);
  const rightOf = (part: string) => page.locator(`${PICKER} [part=${part}]`).evaluate((node) => node.getBoundingClientRect().right);
  await expect.poll(async () => Math.abs((await rightOf('popup')) - (await rightOf('base')))).toBeLessThanOrEqual(1);
  await input.focus();
  await expect.poll(() => input.inputValue()).not.toContain('\u2068');
});

test('F09, F10, F15, F17 and F25 period order, months per row, preview switch and labels', async ({ page }) => {
  await mount(page, { mode: 'datetime', locale: 'ko-KR', hourCycle: 'h12', columnOrder: 'locale' });
  await expect.poll(() => page.locator(`${PICKER} [role=listbox]`).first().locator('[role=option]').count()).toBe(2);
  await mount(page, { numberOfMonths: 3, monthsPerRow: 2 });
  const months = page.locator(`${PICKER} .month`);
  await expect(months).toHaveCount(3);
  expect((await months.nth(2).boundingBox())!.y).toBeGreaterThan((await months.nth(0).boundingBox())!.y);
  await mount(page, { selection: 'range', defaultValue: null, showRangePreview: false, defaultRangeValue: { start: '2024-05-14', end: '' } });
  await page.locator(`${PICKER} [data-day="2024-05-16"]`).hover();
  await expect(page.locator(`${PICKER} [data-preview]`)).toHaveCount(0);
  await mount(page, { locale: 'en-US', uiLocale: 'he' });
  await expect(page.locator(`${PICKER} [part=title]`)).toHaveAttribute('lang', 'en-US');
  await expect(page.locator(`${PICKER} [part=next]`)).toHaveAttribute('aria-label', /[\u0590-\u05ff]/);
});
