import { expect, test, type Page } from '@playwright/test';

/** Puts a date picker between two buttons and records why it closes. */
async function mount(page: Page, attributes = '') {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(async (extra) => {
    await customElements.whenDefined('war-date-time-picker');
    document.body.innerHTML = `<button id="before">Before</button>
      <war-date-time-picker mode="date" time-zone="UTC" default-value="2024-03-15" label="Day"
        show-today-button show-clear-button ${extra}></war-date-time-picker>
      <button id="after">After</button>`;
    const picker = document.querySelector('war-date-time-picker')!;
    const log: string[] = [];
    Object.assign(window, { closeReasons: log });
    picker.addEventListener('war-before-close', (event) =>
      log.push((event as CustomEvent<{ reason: string }>).detail.reason),
    );
  }, attributes);
}

/** Names the focused element, looking through the shadow root. */
const focused = (page: Page) =>
  page.evaluate(() => {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement)
      active = active.shadowRoot.activeElement;
    if (!active) return 'none';
    if (active.hasAttribute('data-cell')) return 'grid';
    return active.id || active.getAttribute('part') || active.localName;
  });

const reasons = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { closeReasons: string[] }).closeReasons,
  );

async function open(page: Page) {
  await page.evaluate(() =>
    (
      document.querySelector('war-date-time-picker') as unknown as {
        show(): void;
      }
    ).show(),
  );
  await expect(
    page.locator('war-date-time-picker [data-cell]').first(),
  ).toBeVisible();
}

/** Presses Tab `count` times and names what gets focus each time. */
async function walk(page: Page, count: number, key = 'Tab') {
  const seen: string[] = [];
  for (let step = 0; step < count; step += 1) {
    await page.keyboard.press(key);
    seen.push(await focused(page));
  }
  return seen;
}

test('Tab past the last button closes the popup and reaches the next page element', async ({
  page,
}) => {
  await mount(page);
  await open(page);
  await page.locator('war-date-time-picker [part~="clear-button"]').focus();
  await page.keyboard.press('Tab');
  await page.waitForTimeout(600);
  await expect(
    page.locator('war-date-time-picker [part="popup"]'),
  ).toBeHidden();
  // The picker and its overlay both announce the close, with the same reason.
  expect(new Set(await reasons(page))).toEqual(new Set(['blur']));
  expect(await focused(page)).toBe('after');
});

test('inline display lets Tab leave without closing anything', async ({
  page,
}) => {
  await mount(page, 'display="inline"');
  await expect(
    page.locator('war-date-time-picker [data-cell]').first(),
  ).toBeVisible();
  await page.locator('#before').focus();
  const seen = await walk(page, 7);
  expect(seen.at(-1)).toBe('after');
  expect(await reasons(page)).toEqual([]);
  await expect(
    page.locator('war-date-time-picker [part="inline"]'),
  ).toBeVisible();
});

test('a modal popup wraps and names its dialog and header buttons', async ({
  page,
}) => {
  await mount(page, 'modal-popup');
  await open(page);
  const popup = page.locator('war-date-time-picker [part="popup"]');
  await expect(popup).toHaveAttribute('aria-modal', 'true');
  await expect(popup).toHaveAccessibleName('Day March 2024');
  await expect(
    page.getByRole('button', { name: 'Previous month' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next month' })).toBeVisible();
  await page.locator('war-date-time-picker [part~="clear-button"]').focus();
  const seen = await walk(page, 7);
  const order = [
    'previous',
    'title',
    'next',
    'grid',
    'today-button',
    'clear-button',
  ];
  expect(seen).toEqual([...order, 'previous']);
  expect(await walk(page, 7, 'Shift+Tab')).toEqual([
    ...[...order].reverse(),
    'clear-button',
  ]);
  expect(await reasons(page)).toEqual([]);
});

test('a header button at its limit keeps focus and leaves the Tab order', async ({ page }) => {
  await mount(page, 'min="2024-02-10" modal-popup');
  await open(page);
  const previous = page.locator('[part=previous]');
  await previous.focus();
  await page.keyboard.press('Enter');
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await expect(previous).toBeFocused();
  // Back from it wraps to the end of the popup, and never to the page.
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('[part=clear-button]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[part=title]')).toBeFocused();
});

test('a click outside closes the popup', async ({ page }) => {
  await mount(page);
  await open(page);
  await page.locator('#after').click();
  await expect(
    page.locator('war-date-time-picker [part="popup"]'),
  ).toBeHidden();
  expect(await reasons(page)).toEqual(['outside-pointer']);
  expect(await focused(page)).toBe('after');
});
