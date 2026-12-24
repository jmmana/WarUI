import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';

/** Puts a picker on the page and records its open changes. */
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
        viewDate: Date.UTC(2024, 2, 15, 12),
        ...(options as object),
      });
      el.addEventListener('war-open-change', (event) => {
        const seen = (document.body.dataset['open'] ?? '').split(' ');
        const { open, reason } = (event as CustomEvent).detail;
        seen.push(`${open}:${reason ?? ''}`);
        document.body.dataset['open'] = seen.join(' ').trim();
      });
      document.body.replaceChildren(el);
      await el.updateComplete;
    },
    [PICKER, props] as const,
  );
}

const picker = (page: Page) => page.locator('war-date-time-picker');
const tabStop = (page: Page) =>
  picker(page).locator('[data-cell][tabindex="0"]');
const changes = (page: Page) =>
  page.evaluate(() => document.body.dataset['open'] ?? '');

test('focus() reaches the day of an inline calendar', async ({ page }) => {
  await mount(page, { display: 'inline', showInput: false });
  await expect(tabStop(page)).toBeVisible();
  await picker(page).evaluate((el: HTMLElement) => el.focus());
  await expect(tabStop(page)).toBeFocused();
});

test('opens and closes from the keyboard with its reason', async ({ page }) => {
  await mount(page, { display: 'popup' });
  const input = picker(page).locator('input[part=input]');
  await input.focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(tabStop(page)).toBeFocused();
  await page.keyboard.press('Alt+ArrowUp');
  await expect(tabStop(page)).toBeHidden();
  await expect.poll(() => changes(page)).toBe('true:keyboard false:keyboard');
  await picker(page).locator('[part=trigger]').press('Enter');
  await expect(tabStop(page)).toBeFocused();
  await expect
    .poll(() => changes(page))
    .toContain('false:keyboard true:keyboard');
});

test('Escape forgets typed letters before it closes', async ({ page }) => {
  await mount(page, {
    display: 'popup',
    typeToJump: true,
    typeAheadTimeout: 5000,
  });
  await picker(page).locator('input[part=input]').focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(tabStop(page)).toBeFocused();
  await page.keyboard.press('j');
  await page.keyboard.press('Escape');
  await expect(tabStop(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(tabStop(page)).toBeHidden();
});

test('? opens the shortcut help and Escape closes only the help', async ({
  page,
}) => {
  await mount(page, { display: 'popup', shortcutHelp: true });
  await picker(page).locator('input[part=input]').focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(tabStop(page)).toBeFocused();
  await page.keyboard.press('Shift+?');
  const help = picker(page).locator('[part=shortcuts]');
  await expect(help).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(help).not.toHaveAttribute('open', '');
  await expect(tabStop(page)).toBeFocused();
});

test('in a dialog, apg keeps the first Escape to the picker', async ({
  page,
}) => {
  await mount(page, { display: 'popup', keyboardPattern: 'apg' });
  await page.evaluate(() => {
    const dialog = document.createElement('dialog');
    dialog.append(document.querySelector('war-date-time-picker')!);
    document.body.append(dialog);
    dialog.showModal();
  });
  // The picker has a dialog of its own in its shadow root.
  const dialog = page.locator('body > dialog');
  await picker(page).locator('input[part=input]').focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(tabStop(page)).toBeFocused();
  const view = () =>
    picker(page).evaluate((el) => (el as unknown as { view: string }).view);
  await page.keyboard.press('Control+ArrowUp');
  await expect.poll(view).toBe('month');
  await page.keyboard.press('Escape');
  await expect.poll(view).toBe('day');
  await expect(tabStop(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(tabStop(page)).toBeHidden();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('a canceled close from the trigger leaves no reason behind', async ({
  page,
}) => {
  await mount(page, { display: 'popup' });
  const trigger = picker(page).locator('[part=trigger]');
  await trigger.press('Enter');
  await expect(tabStop(page)).toBeFocused();
  await picker(page).evaluate((el) =>
    el.addEventListener('war-before-close', (e) => e.preventDefault(), {
      once: true,
    }),
  );
  await trigger.press('Enter');
  await expect(tabStop(page)).toBeVisible();
  await page.mouse.click(5, 700);
  await expect(tabStop(page)).toBeHidden();
  await expect.poll(() => changes(page)).toBe('true:keyboard false:');
});
