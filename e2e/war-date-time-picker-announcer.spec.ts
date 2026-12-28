import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';

/** Puts an inline picker on the page; what its app announcer hears is kept on the body. */
async function mount(page: Page, external: boolean) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, isExternal]) => {
      await import(/* @vite-ignore */ path as string);
      await customElements.whenDefined('war-date-time-picker');
      const el = document.createElement('war-date-time-picker');
      const hear = (text: string) => (document.body.dataset['heard'] = text);
      Object.assign(el, {
        mode: 'date',
        lang: 'en-US',
        label: 'Stay',
        display: 'inline',
        announce: true,
        selection: 'range',
        viewDate: Date.UTC(2024, 2, 15, 12),
        onAnnounce: ({ type, message }: { type: string; message: string }) =>
          `${type}: ${message}`,
        ...(isExternal
          ? {
              announcer: {
                announce: (a: { message: string }) => hear(a.message),
              },
            }
          : {}),
      });
      document.body.replaceChildren(el);
      await el.updateComplete;
    },
    [PICKER, external] as const,
  );
}

const picker = (page: Page) => page.locator('war-date-time-picker');
const day = (page: Page, iso: string) =>
  picker(page).locator(`[data-day="${iso}"]`);

/** Picks two days once the lazy announcer has had time to arrive. */
async function pickRange(page: Page) {
  await page.waitForLoadState('networkidle');
  await day(page, '2024-03-04').click();
  await day(page, '2024-03-08').click();
}

/** The ids of the rules axe finds broken in the picker. */
async function audit(page: Page) {
  await page.mouse.move(0, 0);
  const { violations } = await new AxeBuilder({ page })
    .include('war-date-time-picker')
    .analyze();
  return violations.map((v) => v.id);
}

test('the live region says what the interceptor returns, in the accessibility tree', async ({
  page,
}) => {
  await mount(page, false);
  await pickRange(page);
  await expect(
    picker(page)
      .getByRole('status')
      .filter({ hasText: 'range: Range selected from' }),
  ).toHaveCount(1);
  expect(await audit(page)).toEqual([]);
});

test('an app announcer hears the message and the picker draws no region', async ({
  page,
}) => {
  await mount(page, true);
  await pickRange(page);
  await expect
    .poll(() => page.evaluate(() => document.body.dataset['heard'] ?? ''))
    .toContain('range: Range selected from');
  await expect(picker(page).locator('[part=live]')).toHaveCount(0);
});

test('names and descriptions reach the accessibility tree', async ({
  page,
}) => {
  await mount(page, false);
  await page.evaluate(async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<p id="rule">No past dates</p>',
    );
    const el = document.querySelector('war-date-time-picker')!;
    el.setAttribute('aria-label', 'Outbound flight');
    el.setAttribute('aria-describedby', 'rule');
    Object.assign(el, {
      display: 'popup',
      selection: undefined,
      required: true,
      locale: 'es-ES',
      description: 'One way',
    });
    await el.updateComplete;
  });
  const field = picker(page).getByRole('combobox', { name: 'Outbound flight' });
  await expect(field).toHaveAccessibleDescription('One way No past dates');
  await expect(field).toHaveAttribute('aria-required', 'true');
  await picker(page).locator('[part=trigger]').click();
  await expect(
    picker(page).getByRole('gridcell', {
      name: 'viernes, 15 de marzo de 2024',
    }),
  ).toHaveCount(1);
  expect(await audit(page)).toEqual([]);
});

for (const theme of ['light', 'dark', 'high-contrast']) {
  test(`neighbouring days keep 4.5:1 in the ${theme} theme`, async ({
    page,
  }) => {
    await mount(page, false);
    await page.evaluate(async (name) => {
      const path = '/packages/themes/src/index.ts';
      const { themes } = await import(/* @vite-ignore */ path);
      for (const [token, value] of Object.entries(themes[name] as object))
        document.documentElement.style.setProperty(
          `--war-color-${token}`,
          value as string,
        );
      document.body.style.background = 'var(--war-color-surface)';
      document.body.style.color = 'var(--war-color-on-surface)';
      const el = document.querySelector('war-date-time-picker')!;
      // March on screen: the range starts and runs through days of February.
      el.viewDate = Date.UTC(2024, 2, 15, 12);
      await el.updateComplete;
    }, theme);
    await page.waitForLoadState('networkidle');
    await day(page, '2024-02-28').click();
    await day(page, '2024-03-05').click();
    expect(await audit(page)).toEqual([]);
    await day(page, '2024-02-26').hover();
    const hovered = await new AxeBuilder({ page })
      .include('war-date-time-picker')
      .analyze();
    expect(hovered.violations.map((v) => v.id)).toEqual([]);
  });
}

test('the combobox of time mode is named and controls the popup', async ({
  page,
}) => {
  await mount(page, false);
  await page.evaluate(async () => {
    const el = document.querySelector('war-date-time-picker')!;
    Object.assign(el, {
      mode: 'time',
      display: 'popup',
      selection: undefined,
    });
    await el.updateComplete;
  });
  const field = picker(page).getByRole('combobox', { name: 'Stay' });
  const controlled = await field.getAttribute('aria-controls');
  await expect(picker(page).locator(`[id="${controlled}"]`)).toHaveCount(1);
  expect(await audit(page)).toEqual([]);
});
