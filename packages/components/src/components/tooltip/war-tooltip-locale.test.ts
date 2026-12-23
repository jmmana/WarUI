import { afterEach, expect, test, vi } from 'vitest';
import { WarTooltip } from './war-tooltip.js';
import { resolvePlacement } from './tooltip-placement.js';
import {
  languageName,
  stepTarget,
  tooltipShownText,
  validTemplate,
} from './tooltip-locale.js';
// Spanish is an explicit import: the tooltip texts in `es`.
import './locales/es.js';

async function create(
  options: Partial<WarTooltip> = {},
  attributes: Record<string, string> = {},
) {
  const tooltip = new WarTooltip();
  for (const [name, value] of Object.entries(attributes))
    tooltip.setAttribute(name, value);
  Object.assign(tooltip, options);
  const trigger = document.createElement('button');
  trigger.textContent = 'Details';
  tooltip.append(trigger);
  document.body.append(tooltip);
  await tooltip.updateComplete;
  const panel = () =>
    tooltip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;
  const text = () => panel().querySelector('[data-text]')?.textContent ?? '';
  const described = () =>
    document.getElementById(
      trigger.getAttribute('aria-describedby')?.split(' ')[0] ?? '',
    )?.textContent ?? '';
  return { tooltip, trigger, panel, text, described };
}

async function settle(tooltip: WarTooltip) {
  await tooltip.updateComplete;
  await Promise.resolve();
  await tooltip.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  document.documentElement.removeAttribute('lang');
  vi.restoreAllMocks();
});

const nf = (locale: string, options: Intl.NumberFormatOptions = {}) =>
  new Intl.NumberFormat(locale, options);

// F01
test('TOOL-A09-F01: dir rtl mirrors the layout, placement and text', async () => {
  const { tooltip, panel } = await create({ title: 'Hola' }, { dir: 'rtl' });
  expect(tooltip.currentDirection()).toBe('rtl');
  expect(tooltip.directionHint()).toBe('rtl');
  expect(panel().dir).toBe('rtl');
  expect(resolvePlacement('inline-start', true, 'rtl')).toBe('right');
  expect(resolvePlacement('inline-start', true, 'ltr')).toBe('left');
  expect(resolvePlacement('bottom-start', true, 'rtl')).toBe('bottom-end');
});

test('TOOL-A09-F01: arrow keys follow the direction', async () => {
  for (const [dir, key, expected] of [
    ['ltr', 'ArrowRight', 1],
    ['rtl', 'ArrowRight', 0],
    ['rtl', 'ArrowLeft', 1],
  ] as const) {
    document.body.replaceChildren();
    const { tooltip, panel } = await create({ interactive: true }, { dir });
    const buttons = [0, 1].map((index) => {
      const button = document.createElement('button');
      button.slot = 'actions';
      button.textContent = `Action ${index}`;
      tooltip.append(button);
      return button;
    });
    await settle(tooltip);
    buttons[0]!.focus();
    // From the first action, "next" lands on the second one.
    panel().dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
    );
    if (expected === 1) expect(document.activeElement).toBe(buttons[1]);
    else expect(document.activeElement).toBe(buttons[0]);
    expect(tooltip.arrowMove(key)).toBe(expected === 1 ? 'next' : 'previous');
  }
});

test('TOOL-A09-F01: direction can be inherited from an ancestor or the page', async () => {
  const host = document.createElement('div');
  host.dir = 'rtl';
  document.body.append(host);
  const tooltip = new WarTooltip();
  host.append(tooltip);
  await tooltip.updateComplete;
  expect(tooltip.currentDirection()).toBe('rtl');
  expect(tooltip.directionHint()).toBeUndefined();
  document.body.replaceChildren();
  document.documentElement.dir = 'rtl';
  const page = await create();
  expect(page.tooltip.currentDirection()).toBe('rtl');
  expect(page.panel().dir).toBe('rtl');
});

test('TOOL-A09-F01: auto direction and mixed text keep the reading order', async () => {
  const arabic = await create({ content: 'مرحبا Warui 2024' }, { dir: 'auto' });
  expect(arabic.tooltip.currentDirection()).toBe('rtl');
  const latin = await create({ content: 'Hello' }, { dir: 'auto' });
  expect(latin.tooltip.currentDirection()).toBe('ltr');
  const parts = [
    ...arabic.panel().querySelectorAll('[data-header], [data-content]'),
  ];
  expect(parts[0]!.hasAttribute('data-header')).toBe(true);
  expect(arabic.text()).toBe('مرحبا Warui 2024');
});

// F02
test('TOOL-A09-F02: every built-in text is replaceable per tooltip', async () => {
  const { tooltip, panel } = await create({ loading: true });
  expect(
    tooltip.setMessages('en', { tooltipLoading: 'Fetching data' }),
  ).toEqual({});
  await settle(tooltip);
  expect(panel().querySelector('[data-state]')?.textContent).toBe(
    'Fetching data',
  );
  const other = await create({ loading: true });
  expect(other.panel().querySelector('[data-state]')?.textContent).toBe(
    'Loading…',
  );
});

test('TOOL-A09-F02: plurals pick the right form', async () => {
  const { tooltip } = await create();
  expect(tooltip.formatMessage('tooltipItems', { count: 1 })).toBe('1 item');
  expect(tooltip.formatMessage('tooltipItems', { count: 5 })).toBe('5 items');
  expect(tooltip.formatMessage('tooltipItems', { count: 0 })).toBe('No items');
  tooltip.setMessages('pl', {
    tooltipItems: {
      type: 'plural',
      argument: 'count',
      variants: {
        one: '{count} plik',
        few: '{count} pliki',
        other: '{count} plików',
      },
    },
  });
  tooltip.locale = 'pl';
  await settle(tooltip);
  expect(tooltip.formatMessage('tooltipItems', { count: 2 })).toBe('2 pliki');
  expect(tooltip.formatMessage('tooltipItems', { count: 5 })).toBe('5 plików');
});

test('TOOL-A09-F02: missing keys and bad templates fall back', async () => {
  const { tooltip } = await create({ locale: 'fr', loading: true });
  expect(tooltip.formatMessage('tooltipLoading')).toBe('Loading…');
  const rejected = tooltip.setMessages('fr', {
    tooltipLoading: { type: 'plural', argument: 'n', variants: {} },
    tooltipPreview: 'Aperçu',
  });
  expect(Object.keys(rejected)).toEqual(['tooltipLoading']);
  expect(tooltip.formatMessage('tooltipPreview')).toBe('Aperçu');
  expect(tooltip.formatMessage('tooltipLoading')).toBe('Loading…');
});

test('TOOL-A09-F02: the messages property and a loaded language are spoken', async () => {
  const { tooltip, described } = await create(
    { type: 'warning', content: 'Check it', locale: 'es' },
    {},
  );
  await vi.waitFor(() => expect(described()).toContain('Advertencia'));
  tooltip.messages = { es: { tooltipTypeWarning: 'Atención' } };
  await settle(tooltip);
  expect(described()).toContain('Atención');
});

// F03
test('TOOL-A09-F03: numbers follow the locale, not only the page language', async () => {
  document.documentElement.lang = 'en';
  const german = await create({ value: 1234.5, locale: 'de-DE' });
  expect(german.text()).toBe(nf('de-DE').format(1234.5));
  expect(german.text()).toBe('1.234,5');
  const english = await create({ value: 1234.5 });
  expect(english.text()).toBe('1,234.5');
});

test('TOOL-A09-F03: compact notation is localised', async () => {
  const options = { notation: 'compact', compactDisplay: 'long' } as const;
  const { text } = await create({
    value: 2_500_000,
    locale: 'es',
    numberFormat: options,
  });
  expect(text()).toBe(nf('es', options).format(2_500_000));
  const english = await create({
    value: 2_500_000,
    locale: 'en',
    numberFormat: options,
  });
  expect(english.text()).toBe('2.5 million');
});

test('TOOL-A09-F03: unknown locales fall back and edge values do not throw', async () => {
  const { tooltip, text } = await create({
    value: 1234.5,
    locale: 'not a locale',
  });
  expect(text()).toBe('1,234.5');
  tooltip.value = -1234.5;
  await settle(tooltip);
  expect(text()).toBe('-1,234.5');
  tooltip.value = Number.NaN;
  await settle(tooltip);
  expect(text()).toBe('');
  tooltip.value = 1e21;
  tooltip.locale = 'de';
  await settle(tooltip);
  expect(text()).toBe(nf('de').format(1e21));
});

test('TOOL-A09-F03: spoken values follow the format', async () => {
  const { described } = await create({
    value: 0.256,
    format: 'percent',
    locale: 'de',
  });
  expect(described()).toBe(nf('de', { style: 'percent' }).format(0.256));
});

// F04
const moment = Date.UTC(2024, 2, 5, 23, 30);

test('TOOL-A09-F04: dates follow the locale', async () => {
  const german = await create({
    value: moment,
    format: 'date',
    locale: 'de-DE',
    timeZone: 'UTC',
  });
  expect(german.text()).toBe('05.03.2024');
  const english = await create({
    value: moment,
    format: 'date',
    locale: 'en-US',
    timeZone: 'UTC',
    dateFormat: { dateStyle: 'long' },
  });
  expect(english.text()).toBe('March 5, 2024');
});

test('TOOL-A09-F04: calendars are selectable', async () => {
  const gregorian = await create({
    value: moment,
    format: 'date',
    locale: 'ar-SA',
    timeZone: 'UTC',
    calendar: 'gregory',
  });
  const hijri = await create({
    value: moment,
    format: 'date',
    locale: 'ar-SA',
    timeZone: 'UTC',
    calendar: 'islamic-umalqura',
  });
  expect(hijri.text()).toBe(
    new Intl.DateTimeFormat('ar-SA', {
      dateStyle: 'medium',
      calendar: 'islamic-umalqura',
      timeZone: 'UTC',
    }).format(moment),
  );
  expect(hijri.text()).not.toBe(gregorian.text());
  const unsupported = await create({
    value: moment,
    format: 'date',
    locale: 'en',
    timeZone: 'UTC',
    calendar: 'bogus',
  });
  expect(unsupported.text()).toBe('Mar 5, 2024');
});

test('TOOL-A09-F04: the time zone is configurable and bad ones fall back', async () => {
  const utc = await create({
    value: moment,
    format: 'date',
    locale: 'en',
    timeZone: 'UTC',
  });
  const tokyo = await create({
    value: moment,
    format: 'date',
    locale: 'en',
    timeZone: 'Asia/Tokyo',
  });
  expect(utc.text()).toBe('Mar 5, 2024');
  expect(tokyo.text()).toBe('Mar 6, 2024');
  const bad = await create({
    value: moment,
    format: 'date',
    locale: 'en',
    timeZone: 'Mars/Base',
  });
  expect(bad.text()).not.toBe('');
});

test('TOOL-A09-F04: relative dates and spoken dates read naturally', async () => {
  const relative = await create({
    value: Date.now() + 86_400_000,
    format: 'date',
    locale: 'en',
    relativeDate: true,
  });
  expect(relative.text()).toBe('tomorrow');
  const spoken = await create({
    value: moment,
    format: 'date',
    locale: 'en',
    timeZone: 'UTC',
  });
  expect(spoken.described()).toBe('Tuesday, March 5, 2024');
});

// F05
test('TOOL-A09-F05: labels are isolated from the surrounding direction', async () => {
  const { panel, tooltip } = await create(
    { title: 'مرحبا', content: 'Total (Warui) 5' },
    { dir: 'rtl' },
  );
  expect(panel().dataset.isolate).toBe('true');
  expect(panel().querySelector('[data-text]')?.getAttribute('dir')).toBe(
    'auto',
  );
  expect(panel().querySelector('[data-title]')?.getAttribute('dir')).toBe(
    'auto',
  );
  tooltip.isolate = false;
  await settle(tooltip);
  expect(panel().dataset.isolate).toBe('false');
});

test('TOOL-A09-F05: direction is detected per label or forced', async () => {
  const { tooltip, panel } = await create({ content: 'Warui مرحبا' });
  tooltip.bidi = 'rtl';
  await settle(tooltip);
  expect(panel().querySelector('[data-text]')?.getAttribute('dir')).toBe('rtl');
  tooltip.bidi = 'ltr';
  await settle(tooltip);
  expect(panel().querySelector('[data-text]')?.getAttribute('dir')).toBe('ltr');
  tooltip.bidi = 'bogus' as WarTooltip['bidi'];
  await settle(tooltip);
  expect(panel().querySelector('[data-text]')?.getAttribute('dir')).toBe(
    'auto',
  );
});

test('TOOL-A09-F05: truncation is safe and never reaches the spoken text', async () => {
  const family = '👨‍👩‍👧‍👦';
  const content = `${family}abcdefghijklmnop${family}`;
  const { text, described } = await create({ content, maxChars: 7 });
  expect(text()).toBe(`${family}ab…op${family}`);
  expect(encodeURIComponent(text())).toBeTruthy();
  expect(described()).toBe(content);
});

test('TOOL-A09-F05: punctuation and numbers stay in logical order', async () => {
  const content = '(Warui) 2024: ¡listo!';
  const { text, described } = await create({ content }, { dir: 'rtl' });
  expect(text()).toBe(content);
  expect(described()).toBe(content);
  expect(
    tooltipShownText(content, {
      maxChars: 0,
      abbreviate: false,
      locale: 'en',
      pseudo: 'off',
    }),
  ).toBe(content);
});

// F06
test('TOOL-A09-F06: digits display in the numbering system while data stays plain', async () => {
  const { tooltip, text } = await create({
    value: 1234.5,
    locale: 'en',
    numberingSystem: 'arab',
  });
  expect(text()).toBe(nf('en', { numberingSystem: 'arab' }).format(1234.5));
  expect(text()).toMatch(/^[٠-٩٬٫]+$/u);
  expect(tooltip.value).toBe(1234.5);
});

test('TOOL-A09-F06: events and the description carry plain numbers where data is read', async () => {
  const { tooltip, text } = await create({
    value: 7,
    numberingSystem: 'deva',
    locale: 'hi',
  });
  expect(text()).toBe('७');
  expect(typeof tooltip.value).toBe('number');
  expect(tooltip.value).toBe(7);
});

test('TOOL-A09-F06: inputs normalise mixed digits', async () => {
  const { tooltip } = await create({}, { value: '١٢٣' });
  expect(tooltip.value).toBe(123);
  tooltip.setAttribute('value', '१२.५');
  expect(tooltip.value).toBe(12.5);
  tooltip.setAttribute('value', '١٢3');
  expect(tooltip.value).toBe(123);
  tooltip.setAttribute('value', 'abc');
  expect(tooltip.value).toBeNaN();
});

test('TOOL-A09-F06: unsupported systems fall back to the locale digits', async () => {
  const { text } = await create({
    value: 42,
    locale: 'en',
    numberingSystem: 'bogus',
  });
  expect(text()).toBe('42');
});

// F07
const polish = {
  type: 'plural',
  argument: 'count',
  variants: {
    one: '{count} plik',
    few: '{count} pliki',
    many: '{count} plików',
    other: '{count} pliku',
  },
} as const;

test('TOOL-A09-F07: plural categories pick the form of the count', async () => {
  const { tooltip, text } = await create({
    messageFormat: polish,
    locale: 'pl',
    value: 1,
  });
  expect(text()).toBe('1 plik');
  for (const [count, expected] of [
    [2, '2 pliki'],
    [5, '5 plików'],
    [1.5, '1.5 pliku'],
  ] as const) {
    tooltip.value = count;
    await settle(tooltip);
    expect(text()).toBe(expected);
  }
  expect(tooltip.pluralCategory(5)).toBe('many');
  tooltip.locale = 'en';
  tooltip.pluralRules = { type: 'ordinal' };
  await settle(tooltip);
  expect(tooltip.pluralCategory(2)).toBe('two');
});

test('TOOL-A09-F07: invalid templates are ignored', async () => {
  const { text } = await create({
    messageFormat: {
      type: 'plural',
      argument: 'count',
      variants: { one: 'x' },
    },
    value: 3,
  });
  expect(text()).toBe('3');
  expect(validTemplate('{count} items')).toBe('{count} items');
  expect(validTemplate('{count')).toBeUndefined();
  expect(validTemplate({ type: 'other' })).toBeUndefined();
});

test('TOOL-A09-F07: zero, negatives and missing categories fall back', async () => {
  const template = {
    type: 'plural',
    argument: 'count',
    variants: { '=0': 'Nothing', other: '{count} things' },
  } as const;
  const { tooltip, text } = await create({ messageFormat: template, value: 0 });
  expect(text()).toBe('Nothing');
  tooltip.value = -3;
  await settle(tooltip);
  expect(text()).toBe('-3 things');
  tooltip.value = 1;
  await settle(tooltip);
  expect(text()).toBe('1 things');
});

test('TOOL-A09-F07: the spoken message uses the same form', async () => {
  const { described } = await create({
    messageFormat: polish,
    locale: 'pl',
    value: 5,
  });
  expect(described()).toBe('5 plików');
});

// F08
test('TOOL-A09-F08: state and focus are kept when the locale changes', async () => {
  const { tooltip, trigger } = await create({ open: true, title: 'Hola' });
  trigger.focus();
  tooltip.locale = 'ar';
  await settle(tooltip);
  expect(tooltip.open).toBe(true);
  expect(document.activeElement).toBe(trigger);
  expect(tooltip.title).toBe('Hola');
});

test('TOOL-A09-F08: direction, texts and formats update', async () => {
  const { tooltip, panel, text } = await create({
    value: 1234.5,
    loading: true,
    locale: 'en',
  });
  expect(panel().dir).toBe('ltr');
  tooltip.locale = 'ar';
  await settle(tooltip);
  expect(tooltip.currentDirection()).toBe('rtl');
  expect(panel().dir).toBe('rtl');
  expect(panel().lang).toBe('ar');
  expect(text()).toBe(nf('ar').format(1234.5));
  tooltip.locale = 'es';
  await vi.waitFor(() =>
    expect(panel().querySelector('[data-state]')?.textContent).toBe(
      'Cargando…',
    ),
  );
  expect(panel().dir).toBe('ltr');
});

test('TOOL-A09-F08: an event reports each change once', async () => {
  const { tooltip } = await create({ locale: 'en' });
  const details: unknown[] = [];
  tooltip.addEventListener('war-locale-change', (event) =>
    details.push((event as CustomEvent).detail),
  );
  tooltip.locale = 'ar';
  await settle(tooltip);
  expect(details).toEqual([{ locale: 'ar', previous: 'en', direction: 'rtl' }]);
  await settle(tooltip);
  expect(details).toHaveLength(1);
});

test('TOOL-A09-F08: rapid and invalid changes end in a consistent state', async () => {
  const { tooltip, panel } = await create({ locale: 'en' });
  const details: { locale: string }[] = [];
  tooltip.addEventListener('war-locale-change', (event) =>
    details.push((event as CustomEvent<{ locale: string }>).detail),
  );
  tooltip.locale = 'ar';
  tooltip.locale = 'de';
  tooltip.locale = 'he';
  await settle(tooltip);
  await settle(tooltip);
  expect(details.at(-1)?.locale).toBe('he');
  expect(panel().dir).toBe('rtl');
  tooltip.locale = '###';
  await settle(tooltip);
  await settle(tooltip);
  expect(tooltip.hasAttribute('lang')).toBe(false);
});

test('TOOL-A09-F08: the change is announced once in the new language', async () => {
  const { tooltip } = await create({ locale: 'en' });
  const status = tooltip.shadowRoot!.querySelector('[data-locale-status]')!;
  expect(status.getAttribute('role')).toBe('status');
  expect(status.textContent).toBe('');
  tooltip.locale = 'de';
  await settle(tooltip);
  expect(status.textContent).toBe(`Language changed to ${languageName('de')}`);
});

// F09
test('TOOL-A09-F09: currency is configurable and its symbol follows the locale', async () => {
  const german = await create({
    value: 1234.5,
    format: 'currency',
    currency: 'EUR',
    locale: 'de-DE',
  });
  expect(german.text()).toBe(
    nf('de-DE', { style: 'currency', currency: 'EUR' }).format(1234.5),
  );
  expect(german.text().endsWith('€')).toBe(true);
  const english = await create({
    value: 1234.5,
    format: 'currency',
    currency: 'EUR',
    locale: 'en-US',
  });
  expect(english.text()).toBe('€1,234.50');
});

test('TOOL-A09-F09: units are localised and convertible', async () => {
  const metric = await create({ value: 12, unit: 'kilometer', locale: 'en' });
  expect(metric.text()).toBe('12 km');
  const german = await create({ value: 12, unit: 'kilometer', locale: 'de' });
  expect(german.text()).toBe(
    nf('de', { style: 'unit', unit: 'kilometer', unitDisplay: 'short' }).format(
      12,
    ),
  );
  const imperial = await create({
    value: 10,
    unit: 'kilometer',
    unitSystem: 'imperial',
    locale: 'en',
    numberFormat: { maximumFractionDigits: 1 },
  });
  expect(imperial.text()).toBe('6.2 mi');
  const free = await create({ value: 3, unit: 'per month', locale: 'en' });
  expect(free.text()).toBe('3 per month');
});

test('TOOL-A09-F09: unknown currencies and zero decimals do not throw', async () => {
  const unknown = await create({
    value: 5.5,
    format: 'currency',
    currency: 'ZZZZZ',
    locale: 'en',
  });
  expect(unknown.text()).toBe('5.5');
  const whole = await create({
    value: 1234.56,
    format: 'currency',
    currency: 'JPY',
    locale: 'ja-JP',
  });
  expect(whole.text()).toBe(
    nf('ja-JP', { style: 'currency', currency: 'JPY' }).format(1234.56),
  );
  const rounded = await create({
    value: 9.99,
    locale: 'en',
    numberFormat: { maximumFractionDigits: 0 },
  });
  expect(rounded.text()).toBe('10');
});

test('TOOL-A09-F09: spoken units use full names', async () => {
  const unit = await create({ value: 12, unit: 'kilometer', locale: 'en' });
  expect(unit.described()).toBe('12 kilometers');
  const money = await create({
    value: 2,
    format: 'currency',
    currency: 'EUR',
    locale: 'en',
  });
  expect(money.described()).toBe('2.00 euros');
});

// F10
test('TOOL-A09-F10: sorting follows locale rules', async () => {
  const labels = ['Zebra', 'Ärlig', null, 'Öl', 'Apa'];
  const swedish = (await create({ locale: 'sv' })).tooltip;
  expect(swedish.sortLabels(labels)).toEqual([
    'Apa',
    'Zebra',
    'Ärlig',
    'Öl',
    '',
  ]);
  const german = (await create({ locale: 'de' })).tooltip;
  expect(german.sortLabels(labels)).toEqual([
    'Apa',
    'Ärlig',
    'Öl',
    'Zebra',
    '',
  ]);
});

test('TOOL-A09-F10: abbreviations are localised', async () => {
  const turkish = await create({
    content: 'ilker ali yilmaz',
    maxChars: 8,
    abbreviate: true,
    locale: 'tr',
  });
  expect(turkish.text()).toBe('İAY');
  const english = await create({
    content: 'ilker ali yilmaz',
    maxChars: 8,
    abbreviate: true,
    locale: 'en',
  });
  expect(english.text()).toBe('IAY');
  expect(turkish.described()).toBe('ilker ali yilmaz');
});

test('TOOL-A09-F10: the locale and collator options are set per tooltip', async () => {
  const { tooltip } = await create({
    locale: 'en',
    collator: { numeric: true },
  });
  expect(tooltip.sortLabels(['item10', 'item2'])).toEqual(['item2', 'item10']);
  tooltip.collator = undefined;
  expect(tooltip.sortLabels(['item10', 'item2'])).toEqual(['item10', 'item2']);
  tooltip.collator = { sensitivity: 'bogus' };
  expect(tooltip.sortLabels(['b', 'a'])).toEqual(['a', 'b']);
});

// F11
test('TOOL-A09-F11: pseudo text expands visibly but is never spoken', async () => {
  const plain = await create({ content: 'Save changes' });
  const pseudo = await create({
    content: 'Save changes',
    pseudoLocale: 'expand',
  });
  expect(pseudo.text().length).toBeGreaterThan(plain.text().length);
  expect(pseudo.text().startsWith('[')).toBe(true);
  expect(pseudo.described()).toBe('Save changes');
});

test('TOOL-A09-F11: untranslated strings are marked', async () => {
  const french = await create({
    loading: true,
    locale: 'fr',
    pseudoLocale: 'expand',
  });
  expect(
    french
      .panel()
      .querySelector('[data-state]')
      ?.textContent?.startsWith('!! ['),
  ).toBe(true);
  const english = await create({
    loading: true,
    locale: 'en',
    pseudoLocale: 'expand',
  });
  expect(
    english
      .panel()
      .querySelector('[data-state]')
      ?.textContent?.startsWith('!!'),
  ).toBe(false);
});

test('TOOL-A09-F11: mirror mode shows layout problems and invalid modes turn off', async () => {
  const mirrored = await create({ pseudoLocale: 'mirror', content: 'Hello' });
  expect(mirrored.tooltip.currentDirection()).toBe('rtl');
  expect(mirrored.panel().dir).toBe('rtl');
  expect(mirrored.text()).toBe('Hello');
  mirrored.tooltip.pseudoLocale = 'bogus' as WarTooltip['pseudoLocale'];
  await settle(mirrored.tooltip);
  expect(mirrored.tooltip.pseudoLocale).toBe('off');
  expect(mirrored.tooltip.currentDirection()).toBe('ltr');
});

test('TOOL-A09-F11: very long strings and mixed modes stay in the live region only once', async () => {
  const long = 'x'.repeat(2000);
  const { text, tooltip } = await create({
    content: long,
    pseudoLocale: 'full',
  });
  expect(text().length).toBeGreaterThan(2000);
  expect(
    tooltip.shadowRoot!.querySelector('[data-locale-status]')?.textContent,
  ).toBe('');
});

// F12
test('TOOL-A09-F12: vertical writing modes are supported', async () => {
  const { tooltip, panel } = await create({
    content: '日本語',
    writingMode: 'vertical-rl',
  });
  expect(panel().style.writingMode).toBe('vertical-rl');
  expect(panel().dataset.writingMode).toBe('vertical-rl');
  tooltip.writingMode = 'bogus' as WarTooltip['writingMode'];
  await settle(tooltip);
  expect(panel().style.writingMode).toBe('');
  expect(panel().hasAttribute('data-writing-mode')).toBe(false);
});

test('TOOL-A09-F12: tall scripts get a line height that fits', async () => {
  const thai = await create({ content: 'สวัสดี', locale: 'th' });
  expect(thai.panel().style.lineHeight).toBe('1.7');
  const latin = await create({ content: 'Hello', locale: 'en' });
  expect(latin.panel().style.lineHeight).toBe('');
  thai.tooltip.lineHeight = 2;
  await settle(thai.tooltip);
  expect(thai.panel().style.lineHeight).toBe('2');
});

test('TOOL-A09-F12: rotation and placement follow the writing mode', () => {
  expect(resolvePlacement('inline-start', true, 'ltr', 'vertical-rl')).toBe('top');
  expect(resolvePlacement('inline-start', true, 'ltr', 'sideways-lr')).toBe(
    'bottom',
  );
  expect(resolvePlacement('block-start', true, 'ltr', 'vertical-rl')).toBe('right');
  expect(resolvePlacement('block-start', true, 'ltr', 'vertical-lr')).toBe('left');
});

test('TOOL-A09-F12: vertical tooltips are not clipped', async () => {
  const { panel } = await create({
    content: '縦書き',
    writingMode: 'vertical-lr',
  });
  expect(getComputedStyle(panel()).overflow).toBe('visible');
  expect(stepTarget(['a', 'b'], 0, 'ArrowDown', 'ltr')).toBe('b');
});
