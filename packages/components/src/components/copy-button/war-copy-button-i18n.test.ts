import { afterEach, beforeEach, expect, test, vi, type Mock } from 'vitest';
import {
  abbreviateCopyLabel,
  detectCopyDirection,
  directionStep,
  formatCopyCount,
  formatCopyDate,
  formatCopyMessage,
  formatCopyNumber,
  formatCopyQuantity,
  formatCopyRelativeDate,
  getLocaleWeekStart,
  isolateBidiText,
  normalizeCopyDigits,
  parseNormalizedNumber,
  pluralRuleCategory,
  sortCopyItemsByLocale,
  toCopyPseudoLocale,
  truncateBidiMiddle,
  validateCopyMessage,
} from './copy-i18n.js';
import { WarCopyButton } from './war-copy-button.js';
// Spanish is an explicit import: the copy-button texts in `es`.
import './locales/es.js';

let clipboard: {
  writeText: Mock<(text: string) => Promise<void>>;
};

beforeEach(() => {
  clipboard = {
    writeText: vi.fn(() => Promise.resolve()),
  };
});

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  vi.restoreAllMocks();
});

async function add(
  setup: (el: WarCopyButton) => void = () => {},
): Promise<WarCopyButton> {
  const el = new WarCopyButton();
  el.clipboard = clipboard;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const base = (el: WarCopyButton): HTMLButtonElement => {
  const button = el.shadowRoot?.querySelector<HTMLButtonElement>('[part=base]');
  if (!button) throw new Error('missing base button');
  return button;
};

const part = (el: WarCopyButton, name: string): HTMLElement | null =>
  el.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null;

const live = (el: WarCopyButton): string =>
  el.shadowRoot?.querySelector('[aria-live]')?.textContent?.trim() ?? '';

const cssText = (): string =>
  (WarCopyButton.styles as unknown as { cssText: string }[])
    .map((entry) => entry.cssText)
    .join('\n');

test('COPY-A07-F01: mirrors direction via dir attribute, auto detection, locale and inheritance', async () => {
  const rtl = await add((e) => {
    e.dir = 'rtl';
    e.label = 'نسخ';
    e.value = 'abc';
  });
  expect(rtl.resolvedDirection).toBe('rtl');
  expect(base(rtl).getAttribute('dir')).toBe('rtl');

  const autoRtl = await add((e) => {
    e.dir = 'auto';
    e.label = 'نسخ الرمز (ABC)';
  });
  expect(autoRtl.resolvedDirection).toBe('rtl');

  const autoLtr = await add((e) => {
    e.dir = 'auto';
    e.label = 'Copy الرمز';
  });
  expect(autoLtr.resolvedDirection).toBe('ltr');

  const container = document.createElement('div');
  container.setAttribute('dir', 'rtl');
  const inherited = new WarCopyButton();
  inherited.clipboard = clipboard;
  container.append(inherited);
  document.body.append(container);
  await inherited.updateComplete;
  expect(inherited.resolvedDirection).toBe('rtl');

  expect(cssText()).toContain("[part='base'][dir='rtl'] [part='copy-icon']");
  expect(cssText()).toContain('::slotted([data-war-mirror])');
});

test('COPY-A07-F01: arrow keys follow LTR and RTL direction inside a toolbar', async () => {
  expect(directionStep('ArrowRight', 'ltr')).toBe(1);
  expect(directionStep('ArrowLeft', 'ltr')).toBe(-1);
  expect(directionStep('ArrowRight', 'rtl')).toBe(-1);
  expect(directionStep('ArrowLeft', 'rtl')).toBe(1);

  const toolbar = document.createElement('div');
  toolbar.setAttribute('role', 'toolbar');
  toolbar.setAttribute('dir', 'rtl');
  const first = new WarCopyButton();
  const second = new WarCopyButton();
  first.label = 'الأول';
  second.label = 'الثاني';
  toolbar.append(first, second);
  document.body.append(toolbar);
  await first.updateComplete;
  await second.updateComplete;

  base(first).focus();
  base(first).dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
  );
  expect(second.shadowRoot?.activeElement).toBe(base(second));

  base(second).dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
  );
  expect(first.shadowRoot?.activeElement).toBe(base(first));
});

test('COPY-A07-F02: supports built-in translations, global/instance overrides and English fallback', async () => {
  const esBtn = await add((e) => {
    e.locale = 'es-ES';
    e.value = 'hola';
  });
  await vi.waitFor(async () => {
    await esBtn.updateComplete;
    expect(part(esBtn, 'label')?.textContent?.trim()).toBe('Copiar');
  });

  const custom = await add((e) => {
    e.locale = 'fr-FR';
    e.value = 'bonjour';
    e.messages = {
      copy: 'Copier',
      copied: 'Copié !',
    };
  });
  expect(part(custom, 'label')?.textContent?.trim()).toBe('Copier');
  await custom.copy();
  expect(part(custom, 'tooltip')?.textContent?.trim()).toBe('Copié !');

  // Missing key falls back to English
  custom.disableWhenEmpty = true;
  custom.value = '';
  custom.showReason = true;
  await custom.updateComplete;
  expect(part(custom, 'reason')?.textContent?.trim()).toBe('Nothing to copy');

  const rejected = custom.setMessages({ broken: '{unclosed' });
  expect(rejected.broken?.length).toBeGreaterThan(0);

  const globalRejected = WarCopyButton.setMessages('de', {
    copy: 'Kopieren',
    bad: '{missing',
  });
  expect(globalRejected.bad?.length).toBeGreaterThan(0);
  const deBtn = await add((e) => (e.locale = 'de-DE'));
  expect(part(deBtn, 'label')?.textContent?.trim()).toBe('Kopieren');
});

test('COPY-A07-F03: formats numbers, compact counts, negative/large values and unknown locales safely', async () => {
  expect(formatCopyNumber(1234.5, { locale: 'de-DE' })).toContain('1.234,5');
  expect(formatCopyNumber(-42.5, { locale: 'en-US' })).toContain('42.5');
  expect(
    formatCopyNumber(1_250_000, {
      locale: 'en-US',
      numberFormat: { notation: 'compact' },
    }),
  ).toMatch(/1\.3M|1\.2M/);
  expect(formatCopyNumber(Number.NaN, { locale: 'en-US' })).toBe('');
  expect(formatCopyCount(1500, 999, { locale: 'en-US' })).toBe('999+');
  expect(
    formatCopyCount(1500, undefined, {
      locale: 'en-US',
      numberFormat: { notation: 'compact' },
    }),
  ).toMatch(/1\.5K/i);

  const btn = await add((e) => {
    e.locale = 'de-DE';
    e.numericValue = 1234.5;
    e.numberFormat = { minimumFractionDigits: 2 };
  });
  const result = await btn.copy();
  expect(result.ok).toBe(true);
  if (result.ok) expect(result.text).toBe('1.234,50');
});

test('COPY-A07-F04: formats dates with calendar, timeZone, relative dates and region week starts', async () => {
  const saBtn = await add((e) => {
    e.locale = 'ar-SA';
    e.date = '2026-12-04T12:00:00Z';
    e.calendar = 'islamic';
    e.timeZone = 'Asia/Riyadh';
  });
  expect(saBtn.formattedDate).toBeTruthy();
  const result = await saBtn.copy();
  expect(result.ok).toBe(true);
  if (result.ok) {
    expect(result.text).toBe(saBtn.formattedDate);
    expect(part(saBtn, 'tooltip')?.textContent).toContain(saBtn.formattedDate!);
  }

  const jp = formatCopyDate('2026-12-04T12:00:00Z', {
    locale: 'ja-JP',
    calendar: 'japanese',
    timeZone: 'UTC',
  });
  expect(jp).toBeTruthy();
  expect(
    formatCopyDate('2026-12-04T12:00:00Z', {
      locale: 'en-US',
      timeZone: 'Invalid/Zone',
    }),
  ).toContain('2026');
  expect(formatCopyDate('invalid-date', { locale: 'en-US' })).toBeUndefined();

  expect(formatCopyRelativeDate(-1, 'day', 'en-US')).toMatch(/yesterday/i);
  expect(getLocaleWeekStart('en-US')).toBe(7);
  expect(getLocaleWeekStart('ar-EG')).toBe(6);
  expect(getLocaleWeekStart('es-ES')).toBe(1);
});

test('COPY-A07-F05: isolates bidirectional text, detects per-label direction and truncates safely', async () => {
  expect(detectCopyDirection('مشروع WarUI')).toBe('rtl');
  expect(detectCopyDirection('Order #42 — الرياض')).toBe('ltr');
  expect(detectCopyDirection('12345')).toBeUndefined();

  const isolated = isolateBidiText('WarUI (2026)', 'ltr');
  expect(isolated.startsWith('\u2066')).toBe(true);
  expect(isolated.endsWith('\u2069')).toBe(true);

  const mid = truncateBidiMiddle('AlphaBetaGammaDelta', 9, 'en-US');
  expect(mid).toBe('Alph…elta');

  const btn = await add((e) => {
    e.label = 'مشروع WarUI (2026)';
    e.value = 'مشروع WarUI (2026)';
    e.truncateMiddle = 10;
  });
  expect(btn.bidi).toBe('isolate');
  expect(btn.isolate).toBe(true);
  expect(part(btn, 'label')?.getAttribute('dir')).toBe('auto');
  expect(part(btn, 'label')?.getAttribute('data-bidi')).toBe('isolate');
  expect(part(btn, 'label')?.getAttribute('title')).toBe('مشروع WarUI (2026)');
  expect(btn.value).toBe('مشروع WarUI (2026)');

  btn.isolate = false;
  await btn.updateComplete;
  expect(btn.bidi).toBe('none');
  expect(part(btn, 'label')?.hasAttribute('dir')).toBe(false);
});

test('COPY-A07-F06: displays native numbering system digits while keeping underlying data plain and normalizing inputs', async () => {
  expect(normalizeCopyDigits('١٢٣٤५६78')).toBe('12345678');
  expect(parseNormalizedNumber('١٢٣4')).toBe(1234);

  const btn = await add((e) => {
    e.locale = 'ar-EG';
    e.setAttribute('numbering-system', 'arab');
    e.setAttribute('numeric-value', '١٢٣4');
    e.showCount = true;
  });
  expect(btn.numericValue).toBe(1234);
  expect(btn.formattedValue).toContain('١');

  await btn.copy();
  await btn.copy();
  expect(part(btn, 'count')?.textContent?.trim()).toBe('٢');
  // Underlying data stays plain
  expect(btn.numericValue).toBe(1234);

  const badSystem = formatCopyNumber(42, {
    locale: 'en-US',
    numberingSystem: 'bogus',
  });
  expect(badSystem).toBe('42');
});

test('COPY-A07-F07: formats and validates plural-aware messages across categories', async () => {
  expect(pluralRuleCategory(1, 'pl-PL')).toBe('one');
  expect(pluralRuleCategory(3, 'pl-PL')).toBe('few');
  expect(pluralRuleCategory(5, 'pl-PL')).toBe('many');
  expect(pluralRuleCategory(0, 'en-US')).toBe('other');

  const plTemplate = {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# element',
      few: '# elementy',
      many: '# elementów',
      other: '# elementów',
    },
  };
  expect(validateCopyMessage(plTemplate)).toEqual([]);
  expect(
    validateCopyMessage({ type: 'plural', argument: '', variants: {} }).length,
  ).toBeGreaterThan(0);
  expect(formatCopyMessage(plTemplate, 'pl-PL', { count: 1 })).toBe(
    '1 element',
  );
  expect(formatCopyMessage(plTemplate, 'pl-PL', { count: 3 })).toBe(
    '3 elementy',
  );
  expect(formatCopyMessage(plTemplate, 'pl-PL', { count: 5 })).toBe(
    '5 elementów',
  );

  const btn = await add((e) => {
    e.locale = 'en-US';
    e.showCount = true;
    e.value = 'item';
  });
  await btn.copy();
  expect(part(btn, 'count')?.getAttribute('title')).toBe('Copied 1 time');
  await btn.copy();
  expect(part(btn, 'count')?.getAttribute('title')).toBe('Copied 2 times');
});

test('COPY-A07-F08: runtime locale switching preserves state, count and focus and emits war-copy-button-locale-change once', async () => {
  const btn = await add((e) => {
    e.locale = 'en-US';
    e.value = 'token-1';
    e.successDuration = 0;
    e.showCount = true;
  });

  const events: Array<{ locale: string; direction: string }> = [];
  btn.addEventListener('war-copy-button-locale-change', (ev) => {
    events.push(
      (ev as CustomEvent<{ locale: string; direction: string }>).detail,
    );
  });

  base(btn).focus();
  await btn.copy();
  expect(btn.state).toBe('success');

  btn.locale = 'ar-EG';
  await btn.updateComplete;

  expect(btn.state).toBe('success');
  expect(btn.shadowRoot?.activeElement).toBe(base(btn));
  expect(btn.resolvedDirection).toBe('rtl');
  expect(part(btn, 'count')?.textContent?.trim()).toBe('١');
  expect(events).toEqual([{ locale: 'ar-EG', direction: 'rtl' }]);
  expect(live(btn)).toContain('ar-EG');

  // Setting an invalid locale falls back cleanly to the page/navigator locale without breaking
  btn.locale = 'not_a_valid_locale!!!';
  await btn.updateComplete;
  expect(btn.effectiveLocale.startsWith('en')).toBe(true);
});

test('COPY-A07-F09: localizes currencies and measurement units with metric/imperial conversion and spoken unit names', async () => {
  const eurBtn = await add((e) => {
    e.locale = 'de-DE';
    e.value = '99.5';
    e.currency = 'EUR';
  });
  const eurRes = await eurBtn.copy();
  expect(eurRes.ok).toBe(true);
  if (eurRes.ok) {
    expect(eurRes.text).toContain('€');
    expect(eurRes.text).toContain('99,50');
    expect(part(eurBtn, 'tooltip')?.textContent).toContain('€');
  }

  const impBtn = await add((e) => {
    e.locale = 'en-US';
    e.value = '10';
    e.unit = 'kilometer';
    e.unitSystem = 'imperial';
  });
  const impRes = await impBtn.copy();
  expect(impRes.ok).toBe(true);
  if (impRes.ok) {
    expect(impRes.text).toMatch(/6\.2\s*mi/i);
    expect(live(impBtn)).toMatch(/miles/i);
  }

  expect(
    formatCopyQuantity(20, {
      locale: 'en-US',
      unit: 'celsius',
      unitSystem: 'imperial',
    }),
  ).toContain('68');
  expect(formatCopyQuantity(10, { locale: 'en-US', currency: 'BAD!' })).toBe(
    '10',
  );
});

test('COPY-A07-F10: sorts items using locale-aware collator and abbreviates labels at grapheme boundaries', async () => {
  const svSorted = sortCopyItemsByLocale(
    ['ö', 'a', 'ä', 'z'],
    (item) => item,
    'sv-SE',
  );
  // In Swedish, å/ä/ö sort after z
  expect(svSorted.indexOf('z')).toBeLessThan(svSorted.indexOf('ä'));
  expect(svSorted.indexOf('ä')).toBeLessThan(svSorted.indexOf('ö'));

  expect(abbreviateCopyLabel('Internationalization', 8, 'en-US')).toBe(
    'Interna…',
  );
  expect(abbreviateCopyLabel('👨‍👩‍👧‍👦ABC', 2, 'en-US')).toBe('👨‍👩‍👧‍👦…');

  const btn = await add((e) => {
    e.locale = 'es-ES';
    e.values = ['Zebra', 'Árbol', 'Apple'];
    e.sortValues = true;
    e.label = 'Internationalization';
    e.abbreviate = 8;
  });
  expect(part(btn, 'label')?.textContent?.trim()).toBe('Interna…');
  expect(part(btn, 'label')?.getAttribute('title')).toBe(
    'Internationalization',
  );
  expect(base(btn).getAttribute('aria-label')).toBe('Internationalization');

  const res = await btn.copy();
  expect(res.ok).toBe(true);
  if (res.ok) expect(res.text).toBe('Apple\nÁrbol\nZebra');
});

test('COPY-A07-F11: pseudo-locale expands built-in and custom labels without emitting live announcements', async () => {
  const expanded = toCopyPseudoLocale('Copy code');
  expect(expanded.startsWith('[')).toBe(true);
  expect(expanded.endsWith(']')).toBe(true);
  expect(expanded.length).toBeGreaterThan('Copy code'.length);

  const btn = await add((e) => {
    e.label = 'Copy token';
    e.value = 'secret';
  });
  expect(live(btn)).toBe('');

  btn.pseudoLocale = true;
  await btn.updateComplete;
  expect(part(btn, 'label')?.textContent?.trim()).toContain('[');
  expect(live(btn)).toBe('');
});

test('COPY-A07-F12: supports horizontal/vertical writing modes and lineHeight without clipping', async () => {
  const btn = await add((e) => {
    e.label = '縦書きコピー';
    e.writingMode = 'vertical-rl';
    e.lineHeight = '1.8';
  });
  expect(btn.writingMode).toBe('vertical-rl');
  expect(base(btn).getAttribute('style')).toContain('line-height:1.8');

  btn.setAttribute('writing-mode', 'invalid-mode');
  await btn.updateComplete;
  expect(btn.writingMode).toBe('horizontal-tb');

  btn.lineHeight = 'expression(alert(1))';
  await btn.updateComplete;
  expect(base(btn).hasAttribute('style')).toBe(false);

  expect(cssText()).toContain(
    ":host([writing-mode='vertical-rl']) [part='base']",
  );
  expect(cssText()).toContain('--war-copy-button-line-height');
});
