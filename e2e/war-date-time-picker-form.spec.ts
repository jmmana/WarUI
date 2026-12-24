import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';

/** Puts a picker in a native form. */
async function mount(page: Page, props: Record<string, unknown>) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, options]) => {
      await import(/* @vite-ignore */ path as string);
      await customElements.whenDefined('war-date-time-picker');
      const form = document.createElement('form');
      const el = document.createElement('war-date-time-picker');
      Object.assign(el, {
        name: 'stay',
        // The default is date and time, which picks no list of days.
        mode: 'date',
        lang: 'en-US',
        display: 'inline',
        viewDate: Date.UTC(2024, 2, 1),
        ...(options as object),
      });
      form.append(el);
      document.body.replaceChildren(form);
      await el.updateComplete;
    },
    [PICKER, props] as const,
  );
}

const day = (page: Page, iso: string) =>
  page.locator(`war-date-time-picker [data-day="${iso}"]`);
const sent = (page: Page) =>
  page.evaluate(() => [...new FormData(document.querySelector('form')!)]);
const reset = (page: Page) =>
  page.evaluate(() => document.querySelector('form')!.reset());
const isValid = (page: Page) =>
  page.evaluate(() => document.querySelector('form')!.checkValidity());

test('a range is sent as two named fields and reset to its default', async ({
  page,
}) => {
  await mount(page, {
    selection: 'range',
    formFieldNaming: 'brackets',
    required: true,
  });
  expect(await isValid(page)).toBe(false);
  await day(page, '2024-03-10').click();
  await day(page, '2024-03-12').click();
  await expect
    .poll(() => sent(page))
    .toEqual([
      ['stay[start]', '2024-03-10'],
      ['stay[end]', '2024-03-12'],
    ]);
  expect(await isValid(page)).toBe(true);
  await reset(page);
  await expect(
    page.locator('war-date-time-picker [aria-selected="true"]'),
  ).toHaveCount(0);
  await expect.poll(() => isValid(page)).toBe(false);
});

test('several days repeat the name and a disabled picker sends nothing', async ({
  page,
}) => {
  await mount(page, {
    selection: 'multiple',
    defaultSelectedDates: ['2024-03-04'],
  });
  await day(page, '2024-03-10').click();
  await expect
    .poll(() => sent(page))
    .toEqual([
      ['stay', '2024-03-04'],
      ['stay', '2024-03-10'],
    ]);
  await reset(page);
  await expect.poll(() => sent(page)).toEqual([['stay', '2024-03-04']]);
  await page.evaluate(() => {
    document.querySelector('war-date-time-picker')!.disabled = true;
  });
  await expect.poll(() => sent(page)).toEqual([]);
});

test('a week is sent as its text', async ({ page }) => {
  await mount(page, {
    mode: 'week',
    valueFormat: 'week',
    defaultValue: '2024-W11',
  });
  await expect.poll(() => sent(page)).toEqual([['stay', '2024-W11']]);
});
