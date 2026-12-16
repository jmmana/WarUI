import { afterEach, expect, test, vi } from 'vitest';
import { WarCollapse } from './war-collapse.js';
import {
  abbreviateLabel,
  arrowMove,
  convertUnit,
  parseNumber,
  pseudoText,
  truncateMiddle,
} from './collapse-locale.js';
// Spanish is an explicit import: the collapse texts in `es`.
import './locales/es.js';

async function mount(
  init: Partial<WarCollapse> = {},
  attrs: Record<string, string> = {},
) {
  const element = Object.assign(
    new WarCollapse(),
    { duration: 0, label: 'Shipping' },
    init,
  );
  for (const [name, value] of Object.entries(attrs))
    element.setAttribute(name, value);
  element.textContent = 'Panel content';
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const part = (el: WarCollapse, name: string) =>
  el.shadowRoot?.querySelector<HTMLElement>(`[part~=${name}]`);
const settle = async (el: WarCollapse) => {
  await el.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
};
const keydown = (el: WarCollapse, key: string) =>
  el.triggerButton?.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  document.documentElement.removeAttribute('lang');
  vi.restoreAllMocks();
});

test('COLL-A07-F01 mirrors layout from dir, the page or the label', async () => {
  const el = await mount({}, { dir: 'rtl' });
  expect(el.direction).toBe('rtl');
  expect(el.getAttribute('data-dir')).toBe('rtl');
  el.setAttribute('dir', 'ltr');
  await settle(el);
  expect(el.getAttribute('data-dir')).toBe('ltr');
  el.removeAttribute('dir');
  document.documentElement.dir = 'rtl';
  await settle(el);
  expect(el.direction).toBe('rtl');
  document.documentElement.removeAttribute('dir');
  el.setAttribute('lang', 'ar');
  await settle(el);
  expect(el.direction).toBe('rtl');
  el.setAttribute('dir', 'auto');
  el.label = 'Shipping';
  await settle(el);
  expect(el.direction).toBe('ltr');
  el.label = 'الشحن';
  await settle(el);
  expect(el.direction).toBe('rtl');
});

test('COLL-A07-F01 arrow keys follow the direction and the trigger keeps its logical order', async () => {
  expect(arrowMove('ArrowRight', 'ltr')).toBe('next');
  expect(arrowMove('ArrowRight', 'rtl')).toBe('previous');
  expect(arrowMove('ArrowLeft', 'rtl')).toBe('next');
  expect(arrowMove('ArrowDown', 'rtl')).toBe('next');
  expect(arrowMove('ArrowUp', 'ltr')).toBe('previous');
  expect(arrowMove('Home', 'ltr')).toBeUndefined();
  const el = await mount({}, { dir: 'rtl' });
  const moves: string[] = [];
  el.addEventListener('war-navigate', (e) => moves.push(e.detail.move));
  keydown(el, 'ArrowRight');
  keydown(el, 'ArrowLeft');
  expect(moves).toEqual(['previous', 'next']);
  const order = [
    ...(el.triggerButton?.querySelectorAll(
      '[part~="label"], [part~="indicator"]',
    ) ?? []),
  ].map((node) => node.getAttribute('part'));
  expect(order).toEqual(['label', 'indicator']);
});

test('COLL-A07-F02 translates every built-in text with fallbacks', async () => {
  const el = await mount({ label: '' }, { lang: 'fr' });
  expect(part(el, 'trigger')?.textContent).toContain('Details');
  const rejected = el.setMessages('fr', {
    collapseDetails: 'Détails',
    collapseExpanded: '{name} développé',
    collapseStateClosed: { type: 'plural', argument: 'n', variants: {} },
  });
  expect(Object.keys(rejected)).toEqual(['collapseStateClosed']);
  await settle(el);
  expect(part(el, 'trigger')?.textContent).toContain('Détails');
  expect(part(el, 'description')?.textContent).toBe('Détails, collapsed');
  el.label = 'Livraison';
  await settle(el);
  await el.toggle(true);
  await new Promise((resolve) => setTimeout(resolve, 150));
  await el.updateComplete;
  expect(part(el, 'live')?.textContent?.trim()).toBe('Livraison développé');
  expect(el.formatMessage('collapseNoChanges')).toBe(
    'No changes since the last summary',
  );
});

test('COLL-A07-F02 loads the Spanish defaults', async () => {
  const el = await mount({ label: '', locale: 'es' });
  await vi.waitFor(() => {
    expect(part(el, 'trigger')?.textContent).toContain('Detalles');
  });
});

test('keeps the full header tooltip and accessible name when locale settings shorten the title', async () => {
  vi.useFakeTimers();
  try {
    const el = await mount({
      header: 'Shipment schedule',
      label: 'Shipping queue',
      maxLabelLength: 7,
      headerTooltip: true,
      tooltipDelay: 20,
      triggerArea: 'icon',
      amount: 20,
    });
    expect(part(el, 'label')?.textContent).toBe('Shi…ule');
    expect(part(el, 'trigger')?.getAttribute('aria-label')).toBe(
      'Shipping queue',
    );
    expect(part(el, 'meta')?.textContent).toBe('20');
    expect(part(el, 'tooltip')?.hidden).toBe(true);

    el.triggerButton?.dispatchEvent(new FocusEvent('focus'));
    await vi.advanceTimersByTimeAsync(20);
    await el.updateComplete;
    expect(part(el, 'tooltip')?.hidden).toBe(false);
    expect(part(el, 'tooltip')?.textContent).toContain('Shipment schedule');
  } finally {
    vi.useRealTimers();
  }
});

test('COLL-A07-F03 formats amounts by locale, compact and with fallbacks', async () => {
  const el = await mount({ amount: 1234567.891, locale: 'de' });
  expect(part(el, 'meta')?.textContent?.trim()).toBe('1.234.567,891');
  el.formatLocale = 'en-US';
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('1,234,567.891');
  el.numberFormat = { notation: 'compact' };
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('1.2M');
  el.formatLocale = 'xx-invalid!!';
  el.amount = -0.5;
  el.numberFormat = { style: 'percent' };
  await settle(el);
  expect(part(el, 'meta')?.textContent?.replace(/\s/g, ' ').trim()).toBe(
    '-50 %',
  );
  el.amount = undefined;
  await settle(el);
  expect(part(el, 'meta')).toBeNull();
  expect(part(el, 'description')?.textContent).toBe('Shipping, collapsed');
  el.amount = 12;
  el.formatLocale = '';
  el.numberFormat = { notation: 'nonsense' };
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('12');
});

test('COLL-A07-F03 speaks the formatted value', async () => {
  const el = await mount({ amount: 1000.5, formatLocale: 'en' });
  expect(part(el, 'description')?.textContent).toBe(
    'Shipping, collapsed. 1,000.5',
  );
  expect(part(el, 'meta')?.getAttribute('aria-hidden')).toBe('true');
  expect(part(el, 'trigger')?.getAttribute('aria-describedby')).toContain(
    'description',
  );
});

test('COLL-A07-F04 formats dates by locale, calendar and time zone', async () => {
  const el = await mount({
    date: '2024-03-15T23:30:00Z',
    formatLocale: 'en-US',
    timeZone: 'UTC',
  });
  expect(part(el, 'meta')?.textContent?.trim()).toBe('Mar 15, 2024');
  el.timeZone = 'Asia/Tokyo';
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('Mar 16, 2024');
  el.calendar = 'islamic-umalqura';
  el.formatLocale = 'ar-SA';
  await settle(el);
  expect(part(el, 'meta')?.textContent).toMatch(/١٤٤٥|1445/);
  el.calendar = 'not-a-calendar';
  el.timeZone = 'Not/AZone';
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).not.toBe('');
  el.date = 'garbage';
  await settle(el);
  expect(part(el, 'meta')).toBeNull();
});

test('COLL-A07-F04 shows relative dates and dates in the spoken description', async () => {
  const el = await mount({
    date: String(Date.now() + 86_400_000),
    relativeDate: true,
    formatLocale: 'en',
  });
  expect(part(el, 'meta')?.textContent?.trim()).toBe('tomorrow');
  expect(part(el, 'description')?.textContent).toBe(
    'Shipping, collapsed. tomorrow',
  );
  el.dateFormat = { dateStyle: 'full' };
  el.relativeDate = false;
  el.date = '2024-03-15T12:00:00Z';
  el.timeZone = 'UTC';
  await settle(el);
  expect(part(el, 'description')?.textContent).toBe(
    'Shipping, collapsed. Friday, March 15, 2024',
  );
});

test('COLL-A07-F05 isolates labels, detects direction and truncates safely', async () => {
  const el = await mount({ label: 'الشحن (Acme) 24' });
  const label = part(el, 'label');
  expect(label?.tagName).toBe('BDI');
  expect(label?.getAttribute('dir')).toBe('auto');
  expect(label?.textContent).toBe('الشحن (Acme) 24');
  el.bidi = 'rtl';
  await settle(el);
  expect(part(el, 'label')?.getAttribute('dir')).toBe('rtl');
  el.isolate = false;
  await settle(el);
  expect(part(el, 'label')).toBeNull();
  expect(part(el, 'trigger')?.textContent).toContain('الشحن (Acme) 24');
  expect(truncateMiddle('abcdefghij', 5)).toBe('ab…ij');
  expect(truncateMiddle('abc', 5)).toBe('abc');
  expect(truncateMiddle('a👨‍👩‍👧b👨‍👩‍👧c', 3)).toBe('a…c');
});

test('COLL-A07-F05 keeps the full accessible name when the label is shortened', async () => {
  const el = await mount({
    label: 'Shipping and returns policy',
    maxLabelLength: 9,
  });
  expect(part(el, 'label')?.textContent).toBe('Ship…licy');
  expect(part(el, 'trigger')?.getAttribute('aria-label')).toBe(
    'Shipping and returns policy',
  );
  el.abbreviate = true;
  await settle(el);
  expect(part(el, 'label')?.textContent).toBe('SARP');
  expect(abbreviateLabel('istanbul ile', 3, 'tr')).toBe('İİ');
  expect(abbreviateLabel('Single', 4, 'en')).toBe('Si…e');
  el.maxLabelLength = 0;
  await settle(el);
  expect(part(el, 'trigger')?.hasAttribute('aria-label')).toBe(false);
});

test('COLL-A07-F06 shows native digits while the data stays a plain number', async () => {
  const el = await mount({
    amount: 1234.5,
    formatLocale: 'en',
    numberingSystem: 'arab',
  });
  expect(part(el, 'meta')?.textContent?.trim()).toBe('١٬٢٣٤٫٥');
  expect(part(el, 'description')?.textContent).toContain('١٬٢٣٤٫٥');
  expect(el.amount).toBe(1234.5);
  el.numberingSystem = 'deva';
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('१,२३४.५');
  el.numberingSystem = 'bogus';
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('1,234.5');
});

test('COLL-A07-F06 normalises mixed digits from attributes and messages', async () => {
  expect(parseNumber('١٢٣٤٫٥')).toBe(1234.5);
  expect(parseNumber('१२3,4')).toBe(1234);
  expect(parseNumber('abc')).toBeUndefined();
  const el = await mount({
    numberingSystem: 'arab',
    itemPosition: 2,
    itemCount: 5,
  });
  expect(part(el, 'description')?.textContent).toBe(
    'Shipping, collapsed, ٢ of ٥',
  );
  el.setAttribute('amount', '٣٠');
  await settle(el);
  expect(el.amount).toBe(30);
  expect(el.getItemState().position).toBe(2);
});

test('COLL-A07-F07 selects plural forms, validates templates and falls back', async () => {
  const el = await mount({ locale: 'pl' });
  const rejected = el.setMessages('pl', {
    items: {
      type: 'plural',
      argument: 'count',
      variants: {
        one: '# element',
        few: '# elementy',
        many: '# elementów',
        other: '# elementu',
      },
    },
    bad: { type: 'plural', argument: 'count', variants: { one: 'x' } },
    broken: 'unbalanced {name',
  });
  expect(Object.keys(rejected).sort()).toEqual(['bad', 'broken']);
  const forms = [0, 1, 2, 5, 22, -3].map((n) =>
    el.formatMessage('items', { count: n }),
  );
  expect(forms).toEqual([
    '0 elementów',
    '1 element',
    '2 elementy',
    '5 elementów',
    '22 elementy',
    '-3 elementy',
  ]);
  expect(el.pluralCategory(5)).toBe('many');
  expect(el.pluralCategory(2)).toBe('few');
  el.setMessages('pl', {
    items: {
      type: 'plural',
      argument: 'count',
      variants: { other: '# rzeczy' },
    },
  });
  expect(el.formatMessage('items', { count: 1 })).toBe('1 rzeczy');
  expect(el.formatMessage('bad', { count: 1 })).toBe('bad');
});

test('COLL-A07-F08 switches language and direction keeping state, focus and announcing once', async () => {
  const el = await mount({ locale: 'en' });
  el.setMessages('ar', {
    collapseLocaleChanged: 'تغيرت اللغة إلى {language}',
    collapseDetails: 'تفاصيل',
  });
  await el.toggle(true);
  el.triggerButton?.focus();
  const changes: string[] = [];
  el.addEventListener('war-locale-change', (e) =>
    changes.push(
      `${e.detail.previous}>${e.detail.locale}:${e.detail.direction}`,
    ),
  );
  el.label = '';
  el.locale = 'ar';
  await settle(el);
  expect(el.open).toBe(true);
  expect(el.shadowRoot?.activeElement).toBe(el.triggerButton);
  expect(el.getAttribute('data-dir')).toBe('rtl');
  expect(part(el, 'trigger')?.textContent).toContain('تفاصيل');
  expect(changes).toEqual(['en>ar:rtl']);
  await new Promise((resolve) => setTimeout(resolve, 150));
  await el.updateComplete;
  expect(part(el, 'live')?.textContent).toContain('تغيرت اللغة إلى العربية');
});

test('COLL-A07-F08 survives rapid changes and invalid locales', async () => {
  document.documentElement.lang = 'en';
  const el = await mount({ locale: 'es' });
  const changes: string[] = [];
  el.addEventListener('war-locale-change', (e) =>
    changes.push(e.detail.locale),
  );
  for (const locale of ['ar', 'de', 'he', 'not a locale', 'es']) {
    el.locale = locale;
    await el.updateComplete;
  }
  await settle(el);
  expect(el.getAttribute('lang')).toBe('es');
  expect(changes.at(-1)).toBe('es');
  el.locale = '###';
  await settle(el);
  expect(el.hasAttribute('lang')).toBe(false);
  expect(document.documentElement.lang).toBe('en');
  expect(el.direction).toBe('ltr');
  el.locale = '';
  await settle(el);
  expect(el.hasAttribute('lang')).toBe(false);
});

test('COLL-A07-F09 places currency symbols and spells units by locale', async () => {
  const el = await mount({
    amount: 1234.5,
    currency: 'EUR',
    formatLocale: 'de-DE',
  });
  expect(part(el, 'meta')?.textContent?.replace(/\s/g, ' ').trim()).toBe(
    '1.234,50 €',
  );
  el.formatLocale = 'en-US';
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('€1,234.50');
  expect(part(el, 'description')?.textContent).toContain('1,234.50 euros');
  el.currency = '';
  el.unit = 'kilometer';
  el.numberFormat = { maximumFractionDigits: 0 };
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('1,235 km');
  expect(part(el, 'description')?.textContent).toContain('1,235 kilometers');
  el.currency = 'EU';
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('1,235 km');
  el.currency = '';
  el.unit = 'furlong-per-fortnight-x';
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('1,235');
});

test('COLL-A07-F09 converts known units to the requested system', async () => {
  expect(convertUnit(10, 'kilometer', 'imperial').unit).toBe('mile');
  expect(convertUnit(100, 'celsius', 'imperial')).toEqual({
    value: 212,
    unit: 'fahrenheit',
  });
  expect(convertUnit(5, 'mile', 'imperial')).toEqual({
    value: 5,
    unit: 'mile',
  });
  expect(convertUnit(5, 'unknown', 'metric')).toEqual({
    value: 5,
    unit: 'unknown',
  });
  const el = await mount({
    amount: 100,
    unit: 'kilometer',
    unitSystem: 'imperial',
    formatLocale: 'en',
    numberFormat: { maximumFractionDigits: 1 },
  });
  expect(part(el, 'meta')?.textContent?.trim()).toBe('62.1 mi');
  el.amount = 0;
  el.numberFormat = { maximumFractionDigits: 0 };
  await settle(el);
  expect(part(el, 'meta')?.textContent?.trim()).toBe('0 mi');
});

test('COLL-A07-F10 sorts by locale rules and reflects the order in positions', async () => {
  const names = ['Zebra', 'Örn', 'Ärlig', 'Ålder', 'apa', null, ''];
  const sv = await mount({ locale: 'sv' });
  expect(sv.sortLabels(names)).toEqual([
    'apa',
    'Zebra',
    'Ålder',
    'Ärlig',
    'Örn',
    '',
    '',
  ]);
  const de = await mount({ locale: 'de' });
  expect(de.sortLabels(names)).toEqual([
    'Ålder',
    'apa',
    'Ärlig',
    'Örn',
    'Zebra',
    '',
    '',
  ]);
  de.collator = { caseFirst: 'upper', numeric: true };
  expect(de.sortLabels(['a10', 'a2', 'A1'])).toEqual(['A1', 'a2', 'a10']);
  de.collator = { sensitivity: 'bogus' };
  expect(de.sortLabels(['b', 'a'])).toEqual(['a', 'b']);
  const sorted = sv.sortLabels(['Örn', 'apa']);
  const items = await Promise.all(
    sorted.map((label, i) =>
      mount({ label, itemPosition: i + 1, itemCount: sorted.length }),
    ),
  );
  expect(items.map((item) => item.getItemState().position)).toEqual([1, 2]);
  expect(items[0]?.getAttribute('aria-posinset')).toBe('1');
});

test('COLL-A07-F10 shortens labels with locale-aware abbreviations', async () => {
  const el = await mount({
    label: 'ılık iş akışı',
    maxLabelLength: 5,
    abbreviate: true,
    locale: 'tr',
  });
  expect(part(el, 'label')?.textContent).toBe('IİA');
  el.locale = 'en';
  await settle(el);
  expect(part(el, 'label')?.textContent).toBe('IIA');
});

test('COLL-A07-F11 expands visible text, flags untranslated strings and keeps announcements plain', async () => {
  expect(pseudoText('Details', 'off', true)).toBe('Details');
  expect(pseudoText('Details', 'mirror', false)).toBe('Details');
  const el = await mount({ label: '', pseudoLocale: 'expand' });
  expect(part(el, 'label')?.textContent).toBe('[Détàîls~~~]');
  expect(part(el, 'pseudo')?.getAttribute('aria-hidden')).toBe('true');
  expect(part(el, 'description')?.textContent).toBe('Details, collapsed');
  el.locale = 'fr';
  await settle(el);
  expect(part(el, 'label')?.textContent).toBe('!! [Détàîls~~~]');
  el.pseudoLocale = 'mirror';
  await settle(el);
  expect(part(el, 'label')?.textContent).toBe('!! Details');
  expect(el.direction).toBe('rtl');
  expect(el.getAttribute('data-dir')).toBe('rtl');
  el.pseudoLocale = 'full';
  el.label = 'Custom';
  await settle(el);
  expect(part(el, 'label')?.textContent).toBe('Custom');
  expect(el.direction).toBe('rtl');
  el.pseudoLocale = 'bogus' as WarCollapse['pseudoLocale'];
  await settle(el);
  expect(el.pseudoLocale).toBe('off');
  expect(part(el, 'pseudo')).toBeNull();
});

test('COLL-A07-F12 applies the writing mode, script line height and upright indicator', async () => {
  const el = await mount({ writingMode: 'vertical-rl' });
  expect(el.style.getPropertyValue('--war-collapse-writing-mode')).toBe(
    'vertical-rl',
  );
  expect(el.getAttribute('writing-mode')).toBe('vertical-rl');
  expect(part(el, 'indicator')?.getAttribute('aria-hidden')).toBe('true');
  el.writingMode = 'sideways-lr';
  await settle(el);
  expect(el.style.getPropertyValue('--war-collapse-writing-mode')).toBe(
    'sideways-lr',
  );
  el.writingMode = 'diagonal' as WarCollapse['writingMode'];
  await settle(el);
  expect(el.writingMode).toBe('horizontal-tb');
  expect(el.style.getPropertyValue('--war-collapse-line-height')).toBe('');
  el.locale = 'th';
  await settle(el);
  expect(el.style.getPropertyValue('--war-collapse-line-height')).toBe('1.7');
  el.lineHeight = 2.2;
  await settle(el);
  expect(el.style.getPropertyValue('--war-collapse-line-height')).toBe('2.2');
  el.lineHeight = 0;
  el.locale = 'en';
  await settle(el);
  expect(el.style.getPropertyValue('--war-collapse-line-height')).toBe('');
});
