import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';

/** Puts a popup picker on the page between two things of the app. */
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
        label: 'Departure',
        defaultValue: '2024-05-15',
        ...(options as object),
      });
      const before = document.createElement('p');
      before.textContent = 'Before the picker';
      const main = document.createElement('main');
      main.append(before, el);
      document.body.replaceChildren(main);
      await el.updateComplete;
    },
    [PICKER, props] as const,
  );
  await page.waitForLoadState('networkidle');
}

const picker = (page: Page) => page.locator('war-date-time-picker');

async function open(page: Page) {
  await picker(page).locator('[part=trigger]').click();
  await expect(picker(page).locator('[part=popup] [part=title]')).toBeVisible();
}

async function audit(page: Page) {
  await page.mouse.move(0, 0);
  const { violations } = await new AxeBuilder({ page })
    .include('war-date-time-picker')
    .analyze();
  return violations.map((v) => v.id);
}

test('a modal dialog is named with the month and covers the page', async ({
  page,
  browserName,
}) => {
  await mount(page, { modalPopup: true });
  await open(page);
  await expect(
    picker(page).getByRole('dialog', { name: 'Departure May 2024' }),
  ).toHaveCount(1);
  await expect(page.locator('main > p')).toHaveAttribute('inert', '');
  // axe crashes the Firefox page on the modal dialog (#1829), also in legacy mode
  // and when run by category, though each rule passes on its own. The other two
  // browsers audit this state, and Firefox audits the two tests below.
  if (browserName !== 'firefox') expect(await audit(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('main > p')).not.toHaveAttribute('inert');
});

test('header buttons name their month and announce it once', async ({
  page,
}) => {
  await mount(page, { navTargetLabels: true, announcementDebounceMs: 100 });
  await open(page);
  const next = picker(page).getByRole('button', {
    name: 'Next month, June 2024',
  });
  await next.click();
  await expect(picker(page).getByRole('status')).toContainText('June 2024');
  expect(await audit(page)).toEqual([]);
});

test('week numbers, disabled days and an error pass axe', async ({ page }) => {
  await mount(page, {
    showWeekNumbers: true,
    selectWeekOnWeekNumberClick: true,
    min: '2024-05-10',
    errorMessage: 'Pick a date after May 10.',
    invalid: true,
  });
  const input = picker(page).locator('input');
  await expect(input).toHaveAttribute('aria-errormessage', /-error$/);
  await open(page);
  await expect(picker(page).getByRole('rowheader').first()).toBeVisible();
  expect(await audit(page)).toEqual([]);
});
