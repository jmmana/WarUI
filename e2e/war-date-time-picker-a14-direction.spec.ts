/** DATE-A14: which direction the picker takes, from the public entry. */
import { expect, test, type Page } from '@playwright/test';

const PICKER = 'war-date-time-picker';

/** Puts a picker inside a `main` with the given attributes. */
async function mount(page: Page, props: Record<string, unknown>, outer: Record<string, string> = {}) {
  await page.clock.setFixedTime(new Date('2024-05-15T12:00:00'));
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  await page.evaluate(async ([options, attributes]) => {
    await customElements.whenDefined('war-date-time-picker');
    const el = document.createElement('war-date-time-picker');
    Object.assign(el, { mode: 'date', label: 'Departure', defaultValue: '2024-05-15' });
    for (const [key, value] of Object.entries(options as Record<string, unknown>)) {
      if (key === 'dir') el.setAttribute('dir', value as string);
      else (el as unknown as Record<string, unknown>)[key] = value;
    }
    const main = document.createElement('main');
    for (const [key, value] of Object.entries(attributes as Record<string, string>)) main.setAttribute(key, value);
    main.append(el);
    document.body.replaceChildren(main);
    await el.updateComplete;
  }, [props, outer] as const);
}

const open = async (page: Page) => {
  await page.locator(`${PICKER} [part=trigger]`).click();
  await expect(day(page, '15')).toBeVisible();
};
const day = (page: Page, value: string) => page.locator(`${PICKER} [data-day="2024-05-${value}"]`);

/** `rtl` when the 14th is drawn left of the 13th. */
async function drawn(page: Page): Promise<string> {
  const [thirteenth, fourteenth] = await Promise.all([day(page, '13').boundingBox(), day(page, '14').boundingBox()]);
  return thirteenth!.x > fourteenth!.x ? 'rtl' : 'ltr';
}

const resolved = (page: Page) =>
  page.locator(PICKER).evaluate((el) => (el as unknown as { getResolvedDirection(): string }).getResolvedDirection());

async function expectDirection(page: Page, direction: string) {
  await expect.poll(() => resolved(page)).toBe(direction);
  await expect.poll(() => drawn(page)).toBe(direction);
}

test('F01 an explicit dir mirrors the picker and nothing outside it', async ({ page }) => {
  await mount(page, { dir: 'rtl' });
  await open(page);
  await expectDirection(page, 'rtl');
  await expect(page.locator('main')).not.toHaveAttribute('dir');
  await page.locator(PICKER).evaluate((el) => el.setAttribute('dir', 'ltr'));
  await expectDirection(page, 'ltr');
});

test('F02 dir auto takes the nearest ancestor, through a shadow root', async ({ page }) => {
  await mount(page, { dir: 'auto' }, { dir: 'rtl' });
  await open(page);
  await expectDirection(page, 'rtl');
  await page.locator('main').evaluate((main) => main.setAttribute('dir', 'ltr'));
  await expectDirection(page, 'ltr');
  await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
    document.querySelector('main')!.removeAttribute('dir');
  });
  await expectDirection(page, 'rtl');
  await page.evaluate(async () => {
    document.documentElement.dir = 'ltr';
    const host = document.createElement('div');
    host.dir = 'rtl';
    const el = document.querySelector('war-date-time-picker')!;
    host.attachShadow({ mode: 'open' }).append(el);
    document.body.replaceChildren(host);
    await el.updateComplete;
  });
  await expect.poll(() => resolved(page)).toBe('rtl');
});

test('F03 the locale decides with directionSource locale, and dir wins', async ({ page }) => {
  await mount(page, { directionSource: 'locale', locale: 'fa-IR' });
  await open(page);
  await expectDirection(page, 'rtl');
  await expect(page.locator(`${PICKER} [part=popup]`)).toHaveAttribute('lang', 'fa-IR');
  await expect(page.locator(`${PICKER} [part=popup]`)).toHaveAttribute('dir', 'rtl');
  const set = (name: string, value: string) =>
    page.locator(PICKER).evaluate((el, [key, next]) => ((el as unknown as Record<string, string>)[key!] = next!), [name, value]);
  for (const [locale, direction] of [['en-GB', 'ltr'], ['he-IL', 'rtl'], ['ar-Latn', 'ltr'], ['ur-PK', 'rtl']] as const) {
    await set('locale', locale);
    await expectDirection(page, direction);
  }
  await page.locator(PICKER).evaluate((el) => el.setAttribute('dir', 'ltr'));
  await expectDirection(page, 'ltr');
});

test('F06 and F19: each picker keeps its own arrow keys', async ({ page }) => {
  await mount(page, { dir: 'rtl' });
  await open(page);
  await day(page, '15').focus();
  for (const [key, value] of [['ArrowLeft', '16'], ['ArrowRight', '15'], ['Home', '13'], ['End', '19'], ['ArrowUp', '12'], ['ArrowDown', '19']] as const) {
    await page.keyboard.press(key);
    await expect(day(page, value)).toBeFocused();
  }
  await page.locator(PICKER).evaluate((el) => el.setAttribute('dir', 'ltr'));
  await expect.poll(() => drawn(page)).toBe('ltr');
  // The roving cell is still the 19th; the same key now goes the other way.
  await day(page, '19').focus();
  await page.keyboard.press('ArrowRight');
  await expect(day(page, '20')).toBeFocused();
  expect(await page.evaluate(() => [getComputedStyle(document.body).direction, document.querySelector('main')!.dir])).toEqual(['ltr', '']);
});

test('F11 bidiIsolation isolates the typed value from the public entry', async ({ page }) => {
  const input = page.locator(`${PICKER} input`);
  const style = () => input.evaluate((el) => [getComputedStyle(el).unicodeBidi, getComputedStyle(el).direction, getComputedStyle(el).textAlign]);
  for (const mode of ['auto', 'on', true] as const) {
    await mount(page, { dir: 'rtl', bidiIsolation: mode, format: 'dd/MM/yyyy' });
    await expect.poll(style).toEqual(['isolate', 'ltr', 'right']);
  }
  expect(await input.inputValue()).toBe('15/05/2024');
  await mount(page, { dir: 'rtl', bidiIsolation: 'auto', format: 'd MMMM yyyy', locale: 'he-IL' });
  await expect.poll(async () => (await style())[1]).toBe('rtl');
  expect((await style())[0]).not.toBe('isolate');
  await mount(page, { dir: 'rtl', bidiIsolation: 'off', format: 'dd/MM/yyyy' });
  await expect.poll(async () => (await style())[1]).toBe('rtl');
  expect((await style())[0]).not.toBe('isolate');
});

test('F17 a direction change keeps the state and is told once', async ({ page }) => {
  await mount(page, { observeDirection: true });
  await open(page);
  await day(page, '15').focus();
  await page.locator(PICKER).evaluate((el) => {
    const seen: unknown[] = [];
    Object.assign(window, { seen, same: el });
    el.addEventListener('war-direction-change', (event) => seen.push((event as CustomEvent).detail));
  });
  const seen = () => page.evaluate(() => (window as unknown as { seen: unknown[] }).seen);
  await page.locator('main').evaluate((main) => main.setAttribute('dir', 'rtl'));
  await expect.poll(seen).toEqual([{ direction: 'rtl', previous: 'ltr' }]);
  await expectDirection(page, 'rtl');
  await expect(day(page, '15')).toBeFocused();
  await page.locator(PICKER).evaluate((el) => el.setAttribute('dir', 'ltr'));
  await expect.poll(seen).toHaveLength(2);
  await page.locator(PICKER).evaluate((el) => el.setAttribute('dir', 'ltr'));
  await page.locator(PICKER).evaluate(async (el) => {
    (el as unknown as { directionSource: string }).directionSource = 'locale';
    el.removeAttribute('dir');
    (el as unknown as { locale: string }).locale = 'en-US';
    await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  });
  await expectDirection(page, 'ltr');
  expect(await seen()).toHaveLength(2);
  await page.locator(PICKER).evaluate((el) => ((el as unknown as { locale: string }).locale = 'ar-EG'));
  await expect.poll(seen).toHaveLength(3);
  await expectDirection(page, 'rtl');
});

test('F16 two months read from the inline start, keys cross them', async ({ page }) => {
  await mount(page, { dir: 'rtl', numberOfMonths: 2, defaultValue: '2024-05-31' });
  await page.locator(`${PICKER} [part=trigger]`).click();
  const panels = page.locator(`${PICKER} [role=grid]`);
  await expect(panels).toHaveCount(2);
  expect((await panels.nth(0).boundingBox())!.x).toBeGreaterThan((await panels.nth(1).boundingBox())!.x);
  await day(page, '31').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator(`${PICKER} [data-day="2024-06-01"]:focus`)).toBeVisible();
});

test('F20 labels have no physical words, months are announced, overrides merge', async ({ page }) => {
  await mount(page, { dir: 'rtl', locale: 'ar-EG', ariaLabels: { next: 'Following month' } });
  await open(page);
  const labels = await page.locator(`${PICKER} [aria-label]`).evaluateAll((nodes) => nodes.map((n) => n.getAttribute('aria-label')!));
  expect(labels).toContain('Following month');
  expect(labels).toContain('Previous month');
  expect(labels.filter((label) => /\b(left|right)\b/i.test(label))).toEqual([]);
  await expect(day(page, '15')).toHaveAttribute('aria-label', /مايو/);
  await page.locator(`${PICKER} [part=next]`).click();
  await expect(page.locator(`${PICKER} [aria-live=polite]`).filter({ hasText: 'يونيو' })).toHaveCount(1);
});

test('F15 drilling from a month down to its days keeps the focus', async ({ page }) => {
  await mount(page, { dir: 'rtl', startView: 'month' });
  await page.locator(`${PICKER} [part=trigger]`).click();
  await page.locator(`${PICKER} [role=grid] [tabindex="0"]`).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator(`${PICKER} [data-day]:focus`)).toBeVisible();
});
