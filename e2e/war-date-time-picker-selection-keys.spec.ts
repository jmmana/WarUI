import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';

async function mount(page: Page, props: Record<string, unknown>) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, options]) => {
      await import(/* @vite-ignore */ path as string);
      await customElements.whenDefined('war-date-time-picker');
      const el = document.createElement('war-date-time-picker');
      Object.assign(el, {
        mode: 'date',
        lang: 'en-US',
        display: 'inline',
        viewDate: Date.UTC(2024, 2, 1),
        ...(options as object),
      });
      document.body.replaceChildren(el);
    },
    [PICKER, props] as const,
  );
}

const day = (page: Page, iso: string) =>
  page.locator(`war-date-time-picker [data-day="${iso}"]`);
const focused = (page: Page) =>
  page.locator('war-date-time-picker [data-cell][tabindex="0"]');
const range = (page: Page) =>
  page.evaluate(
    () => document.querySelector('war-date-time-picker')!.rangeValue,
  );

test('pointer: range limits disable ends and truncate cuts the range', async ({
  page,
}) => {
  await mount(page, { selection: 'range', maxRangeDays: 4 });
  await day(page, '2024-03-10').click();
  await expect(day(page, '2024-03-14')).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await day(page, '2024-03-12').click();
  expect(await range(page)).toEqual({ start: '2024-03-10', end: '2024-03-12' });
  await mount(page, {
    selection: 'range',
    disabledDates: ['2024-03-15'],
    rangeDisabledPolicy: 'truncate',
  });
  await day(page, '2024-03-10').click();
  await day(page, '2024-03-20').click();
  expect(await range(page)).toEqual({ start: '2024-03-10', end: '2024-03-14' });
});

test('keyboard: Mod keys, several months with Shift and key commands', async ({
  page,
}) => {
  await mount(page, { platform: 'windows', keyBindings: { today: ['Mod+j'] } });
  await focused(page).focus();
  const before = await focused(page).getAttribute('data-day');
  await page.keyboard.press('PageDown');
  await expect(focused(page)).not.toHaveAttribute('data-day', before!);
  await page.keyboard.press('Control+j');
  await expect(focused(page)).toHaveAttribute('aria-current', 'date');
  await page.evaluate(() => {
    document.querySelector('war-date-time-picker')!.onKeyCommand = (e) =>
      e.preventDefault();
  });
  const held = await focused(page).getAttribute('data-day');
  await page.keyboard.press('ArrowRight');
  await expect(focused(page)).toHaveAttribute('data-day', held!);
  await mount(page, { mode: 'month', periodMultiple: true });
  const months = page.locator('war-date-time-picker [data-cell]');
  await months.nth(2).click();
  await months.nth(4).click({ modifiers: ['Shift'] });
  expect(
    await page.evaluate(() =>
      document.querySelector('war-date-time-picker')!.getSelectedDates(),
    ),
  ).toHaveLength(3);
});
