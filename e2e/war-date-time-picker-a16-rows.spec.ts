import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';

/** Puts a date picker built from the component entry alone on the page. */
async function mount(page: Page, props: Record<string, unknown> = {}) {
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
        label: 'Departure',
        defaultValue: '2024-05-15',
        today: Date.UTC(2024, 4, 21, 12),
        ...(options as object),
      });
      const after = document.createElement('button');
      after.textContent = 'After';
      document.body.replaceChildren(el, after);
      await el.updateComplete;
    },
    [PICKER, props] as const,
  );
  await page.waitForLoadState('networkidle');
}

const picker = (page: Page) => page.locator('war-date-time-picker');
const day = (page: Page, iso: string) =>
  picker(page).locator(`[data-day="${iso}"]`);
const trigger = (page: Page) => picker(page).locator('[part=trigger]');
const inline = { display: 'inline' };

test('DATE-A16-F01 F02 the field and its button are named', async ({
  page,
}) => {
  await mount(page, { description: 'Past days are closed' });
  const input = picker(page).getByRole('combobox').first();
  await expect(input).toHaveAccessibleName('Departure');
  await expect(input).toHaveAccessibleDescription(/Past days are closed/);
  await expect(trigger(page)).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger(page)).toHaveAccessibleName(/2024/);
  await trigger(page).press('Enter');
  await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
});

test('DATE-A16-F04 F05 F07 grid, headers, day names and states', async ({
  page,
}) => {
  await mount(page, { ...inline, showWeekNumbers: true });
  const grid = picker(page).getByRole('grid');
  await expect(grid).toHaveAccessibleName(/May 2024/);
  await expect(grid.getByRole('columnheader', { name: 'Monday' })).toHaveCount(
    1,
  );
  expect(await grid.getByRole('rowheader').count()).toBeGreaterThan(3);
  await expect(day(page, '2024-05-15')).toHaveAccessibleName(/May 15, 2024/);
  await expect(picker(page).locator('[aria-selected=true]')).toHaveCount(1);
  await expect(day(page, '2024-05-21')).toHaveAttribute('aria-current', 'date');
});

test('DATE-A16-F06 F08 the arrows move and a disabled day is not picked', async ({
  page,
}) => {
  await mount(page, {
    ...inline,
    disabledDates: ['2024-05-16'],
    disabledFocusPolicy: 'focusable',
  });
  await day(page, '2024-05-15').focus();
  await page.keyboard.press('ArrowRight');
  await expect(day(page, '2024-05-16')).toBeFocused();
  await expect(day(page, '2024-05-16')).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await page.keyboard.press('Enter');
  await expect(day(page, '2024-05-15')).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('DATE-A16-F09 F11 opening focuses a day and closing gives focus back', async ({
  page,
}) => {
  await mount(page);
  await trigger(page).click();
  await expect(day(page, '2024-05-15')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger(page)).toBeFocused();
  await trigger(page).click();
  await page.getByRole('button', { name: 'After' }).click();
  await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
  // With no value and no `viewDate` the focus goes to the clock's day.
  await page.clock.setFixedTime(new Date(2024, 4, 21, 12));
  await mount(page, { defaultValue: undefined });
  await trigger(page).click();
  await expect(day(page, '2024-05-21')).toBeFocused();
});

test('DATE-A16-F12 F19 the header names the month and announces it', async ({
  page,
}) => {
  await mount(page, { ...inline, navTargetLabels: true });
  const next = picker(page).locator('[part=next]');
  await expect(next).toHaveAccessibleName(/June 2024/);
  await expect(picker(page).locator('[part=title]')).toHaveAttribute(
    'aria-live',
    'polite',
  );
  await next.click();
  await expect(picker(page).locator('[part=title]')).toContainText('June 2024');
  await expect(picker(page).locator('[part=title]')).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});

test('DATE-A16-F14 the ends of a range are named and announced', async ({
  page,
}) => {
  await mount(page, {
    ...inline,
    selection: 'range',
    announce: true,
    defaultValue: undefined,
    viewDate: Date.UTC(2024, 4, 1, 12),
  });
  await day(page, '2024-05-06').click();
  await day(page, '2024-05-06').focus();
  await page.keyboard.press('ArrowRight');
  await expect(
    picker(page)
      .getByText(/Range end preview/)
      .first(),
  ).toBeAttached();
  await day(page, '2024-05-09').click();
  await expect(day(page, '2024-05-06')).toHaveAccessibleName(/range start/);
  await expect(day(page, '2024-05-09')).toHaveAccessibleName(/range end/);
});

test('DATE-A16-F18 no-animation stops all motion', async ({ page }) => {
  await mount(page, { ...inline, noAnimation: true });
  const moving = await day(page, '2024-05-15').evaluate((cell) => {
    const style = getComputedStyle(cell);
    return [style.animationName, style.transitionDuration];
  });
  expect(moving).toEqual(['none', '0s']);
});

test('DATE-A16-F20 the month view is a grid with rows and limits', async ({
  page,
}) => {
  await mount(page, { ...inline, startView: 'month', min: '2024-03-01' });
  const grid = picker(page).getByRole('grid');
  await expect(grid.getByRole('row')).toHaveCount(3);
  await expect(grid.getByRole('gridcell')).toHaveCount(12);
  await expect(grid.locator('[aria-disabled=true]')).toHaveCount(2);
});
