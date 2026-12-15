import { afterEach, expect, test, vi } from 'vitest';
import { WarDivider } from './war-divider.js';
// Spanish is an explicit import: the divider texts in `es`.
import './locales/es.js';

async function mount(
  init: Partial<WarDivider> = {},
  attrs: Record<string, string> = {},
) {
  const element = Object.assign(
    new WarDivider(),
    { duration: 0, label: 'Chapter' },
    init,
  );
  for (const [name, value] of Object.entries(attrs))
    element.setAttribute(name, value);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  document.documentElement.removeAttribute('lang');
});

test('DIVI-A07-F01 resolves explicit, inherited, auto and locale directions', async () => {
  document.documentElement.dir = 'rtl';
  const divider = await mount();
  expect(divider.resolvedDirection).toBe('rtl');
  divider.setAttribute('dir', 'ltr');
  await divider.updateComplete;
  expect(divider.resolvedDirection).toBe('ltr');
  divider.setAttribute('dir', 'auto');
  divider.label = 'الشحن';
  await divider.updateComplete;
  expect(divider.resolvedDirection).toBe('rtl');
  divider.removeAttribute('dir');
  divider.locale = 'ar';
  await divider.updateComplete;
  expect(divider.resolvedDirection).toBe('rtl');
});

test('DIVI-A07-F02 validates custom messages and falls back for missing keys', async () => {
  const divider = await mount({ locale: 'es' });
  await vi.waitFor(() =>
    expect(divider.formatMessage('dividerAction')).toBe('Acción'),
  );
  expect(
    divider.setMessages('fr', {
      dividerAction: 'Action FR',
      dividerExpanded: '{name} ouvert',
    }),
  ).toEqual({});
  divider.locale = 'fr';
  await divider.updateComplete;
  await vi.waitFor(() =>
    expect(divider.formatMessage('dividerAction')).toBe('Action FR'),
  );
  await vi.waitFor(() =>
    expect(divider.formatMessage('dividerNoChanges')).toBe('No changes.'),
  );
  expect(
    Object.keys(
      divider.setMessages('fr', { dividerAction: { invalid: true } }),
    ),
  ).toEqual(['dividerAction']);
});

test('DIVI-A07-F03/F06 formats counts with locale and numbering system without changing source data', async () => {
  const divider = await mount({ count: '12345.5', locale: 'de-DE' });
  expect(
    divider.shadowRoot?.querySelector('[part="text"]')?.textContent,
  ).toContain('12.345,5');
  divider.numberingSystem = 'arab';
  await divider.updateComplete;
  expect(divider.count).toBe('12345.5');
  expect(
    divider.shadowRoot?.querySelector('[part="text"]')?.textContent,
  ).toMatch(/[٠-٩]/u);
  divider.count = '١٢';
  await divider.updateComplete;
  expect(
    divider.shadowRoot?.querySelector('[part="text"]')?.textContent,
  ).toContain('١٢');
});

test('DIVI-A07-F04 formats calendar and time-zone dates', async () => {
  const divider = await mount({
    date: '2024-03-01T12:00:00Z',
    locale: 'ar-SA',
    calendar: 'islamic',
    timeZone: 'Asia/Riyadh',
  });
  expect(
    divider.shadowRoot?.querySelector('[part="text"]')?.textContent?.trim(),
  ).toBe(
    new Intl.DateTimeFormat('ar-SA', {
      dateStyle: 'medium',
      calendar: 'islamic',
      timeZone: 'Asia/Riyadh',
    }).format(new Date('2024-03-01T12:00:00Z')),
  );
});

test('DIVI-A07-F05 isolates mixed-direction label text', async () => {
  const divider = await mount({ label: 'نسخة Product (42)' }, { dir: 'auto' });
  const label = divider.shadowRoot?.querySelector<HTMLElement>('[part="text"]');
  expect(label?.getAttribute('dir')).toBe('auto');
  expect(getComputedStyle(label!).unicodeBidi).toBe('isolate');
});

test('DIVI-A07-F07 supports locale plurals and labels', async () => {
  const divider = await mount({ locale: 'pl' });
  expect(['one', 'few', 'many', 'other']).toContain(divider.pluralCategory(5));
  expect(divider.formatMessage('dividerMoreChanges', { count: 5 })).toContain(
    '5',
  );
});

test('DIVI-A07-F08 switches locale without losing state or focus and emits once', async () => {
  const divider = await mount({
    locale: 'en',
    collapsible: true,
    expanded: false,
  });
  const label =
    divider.shadowRoot?.querySelector<HTMLElement>('[part="toggle"]');
  label?.focus();
  const changes: unknown[] = [];
  divider.addEventListener('war-localechange', (event) =>
    changes.push((event as CustomEvent).detail),
  );
  divider.locale = 'ar';
  await divider.updateComplete;
  await divider.updateComplete;
  expect(divider.expanded).toBe(false);
  expect(divider.shadowRoot?.activeElement).toBe(label);
  expect(changes).toHaveLength(1);
});

test('DIVI-A07-F09 formats currency and units by locale', async () => {
  const divider = await mount({
    count: '12.5',
    currency: 'EUR',
    locale: 'de-DE',
  });
  expect(
    divider.shadowRoot?.querySelector('[part="text"]')?.textContent,
  ).toContain(
    new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(12.5),
  );
  divider.currency = undefined;
  divider.unit = 'kilometer';
  divider.unitSystem = 'imperial';
  await divider.updateComplete;
  expect(
    divider.shadowRoot?.querySelector('[part="text"]')?.textContent,
  ).toContain(
    new Intl.NumberFormat('de-DE', {
      style: 'unit',
      unit: 'mile',
      unitDisplay: 'short',
    }).format(12.5 * 0.621371),
  );
});

test('DIVI-A07-F10 sorts labels using locale collation', async () => {
  const divider = await mount({ locale: 'sv' });
  expect(divider.sortLabels(['Örebro', 'Zebra', 'Åland', 'Ängelholm'])).toEqual(
    ['Zebra', 'Åland', 'Ängelholm', 'Örebro'],
  );
});

test('DIVI-A07-F12 applies vertical writing mode to the label', async () => {
  const divider = await mount({ writingMode: 'vertical-rl' });
  expect(
    divider.shadowRoot?.querySelector<HTMLElement>('[part="text"]')?.style
      .writingMode,
  ).toBe('vertical-rl');
});

test('DIVI-A07-F10 abbreviates labels by locale graphemes', async () => {
  const divider = await mount({ locale: 'en' });
  expect(divider.abbreviateLabel('User Interface Grid', 4)).toBe('UIG');
  expect(divider.abbreviateLabel('Extraordinarily', 7)).toContain('…');
});

test('DIVI-A07-F11 shows pseudo-locale text without changing the accessible name', async () => {
  const divider = await mount({ label: 'Settings', pseudoLocale: 'expand' });
  const label = divider.shadowRoot?.querySelector<HTMLElement>('[part="text"]');
  expect(label?.textContent).toContain('!! [Séttîngs');
  expect(label?.getAttribute('aria-label')).toBe('Settings');
  expect(divider.accessibleName).toBe('Settings');
});

test('DIVI-A07-F11 mirror pseudo locale overrides auto direction for visual stress', async () => {
  const divider = await mount(
    { label: 'Settings', pseudoLocale: 'mirror' },
    { dir: 'auto' },
  );
  expect(divider.resolvedDirection).toBe('rtl');
  expect(
    divider.shadowRoot?.querySelector('[part="text"]')?.textContent,
  ).toContain('⁧Settings⁩');
});
