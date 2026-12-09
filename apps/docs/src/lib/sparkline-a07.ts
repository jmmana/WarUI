import { check, choice, mirror, spark } from './sparkline-example.js';

const locales = ['en-US', 'de-DE', 'es-CO', 'ar-EG', 'ja-JP'];
const money = [1250.5, 1800, 1420.25, 2450.75];
const times = [0, 1, 2, 3].map((i) => ({
  x: Date.UTC(2026, 2, 1 + i * 9, 23, 30),
  y: 10 + i * 3,
}));

export const f01 = spark({
  id: 'SPAR-A07-F01',
  title: 'RTL direction of the series',
  expected:
    'In RTL the drawing mirrors unless mirroring is turned off; the data is untouched.',
  controls: [
    choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']),
    check('mirrorSeries', 'Mirror series', true),
  ],
  from: (v) => ({
    dir: v.dir,
    mirrorSeries: v.mirrorSeries,
    showEnd: true,
    showLabels: true,
  }),
});

export const f02 = spark({
  id: 'SPAR-A07-F02',
  title: 'Locale number formatting',
  expected: 'Labels, tooltip and summary all switch format together.',
  controls: [
    choice('locale', 'Locale', 'de-DE', locales),
    choice('format', 'Format', 'currency', ['decimal', 'currency', 'percent']),
  ],
  from: (v) => ({
    locale: v.locale,
    showLabels: true,
    summary: true,
    data: v.format === 'percent' ? [0.12, 0.3, 0.45] : money,
    valueFormat:
      v.format === 'currency'
        ? { style: 'currency', currency: 'EUR' }
        : v.format === 'percent'
          ? { style: 'percent' }
          : {},
  }),
  setup({ element, panel }) {
    mirror([element], panel('Summary'), () => element.getSummary());
  },
});

export const f03 = spark({
  id: 'SPAR-A07-F03',
  title: 'Locale date and time labels',
  expected: 'Hover: the date changes language, order and time zone.',
  controls: [
    choice('locale', 'Locale', 'es-CO', locales),
    choice('timeZone', 'Zone', 'Asia/Tokyo', [
      'UTC',
      'America/Bogota',
      'Asia/Tokyo',
    ]),
    choice('style', 'Pattern', 'medium', ['medium', 'weekday and hour']),
  ],
  from: (v) => ({
    data: times,
    xType: 'time',
    locale: v.locale,
    timeZone: v.timeZone,
    dateFormat:
      v.style === 'medium'
        ? { dateStyle: 'medium' }
        : { weekday: 'long', hour: '2-digit', day: 'numeric' },
  }),
  setup({ element, panel }) {
    mirror([element], panel('First point'), () => element.getPointAt(0)!.label);
  },
});

const packs: Record<string, Record<string, string>> = {
  en: {},
  es: {},
  fr: {
    empty: 'Aucune donnée',
    sparkline: 'Graphique',
    up: 'En hausse',
    summaryExtremes: 'Min {min}, max {max}.',
    table: 'Voir le tableau',
    chart: 'Voir le graphique',
    point: 'Point',
    value: 'Valeur',
  },
};

export const f04 = spark({
  id: 'SPAR-A07-F04',
  title: 'Translatable strings',
  expected:
    'Name, summary and table texts switch language; missing keys fall back to English.',
  controls: [choice('pack', 'Language pack', 'es', Object.keys(packs))],
  from: (v) => ({
    locale: v.pack,
    messages: packs[String(v.pack)],
    tableToggle: true,
    summary: true,
  }),
  setup({ element, panel }) {
    mirror(
      [element],
      panel('Texts'),
      () =>
        `${element.shadowRoot!.querySelector('[part="plot"]')!.getAttribute('aria-label')}: ${element.getSummary()}`,
    );
  },
});

export const f05 = spark({
  id: 'SPAR-A07-F05',
  title: 'Plural-aware messages',
  expected: 'The count uses the singular or plural form of the locale.',
  controls: [
    choice('locale', 'Locale', 'en', ['en', 'es', 'de']),
    choice('count', 'Points', '1', ['1', '2', '1200']),
  ],
  from: (v) => ({
    locale: v.locale,
    summaryParts: 'count',
    data: Array.from({ length: Number(v.count) }, (_, i) => i % 9),
  }),
  setup({ element, panel }) {
    mirror([element], panel('Summary'), () => element.getSummary());
  },
});

export const f06 = spark({
  id: 'SPAR-A07-F06',
  title: 'Bidirectional text in labels',
  expected:
    'Mixed-script labels keep their own order and truncate with the full text on hover.',
  controls: [
    choice('labelDir', 'Direction', 'auto', ['auto', 'ltr', 'rtl']),
    choice('max', 'Max length', '0', ['0', '12']),
  ],
  from: (v) => ({
    labelDir: v.labelDir,
    labelMaxLength: Number(v.max),
    startLabel: 'مبيعات Q1 2026',
    endLabel: 'Total (נטו) 35',
  }),
});

export const f07 = spark({
  id: 'SPAR-A07-F07',
  title: 'Numbering systems',
  expected:
    'Labels, tooltip, summary and trend use the chosen digits; data strings still parse.',
  controls: [
    choice('numberingSystem', 'Digits', 'arab', [
      'latn',
      'arab',
      'deva',
      'thai',
    ]),
  ],
  from: (v) => ({
    numberingSystem: v.numberingSystem,
    data: ['١٢', '١٨', '١٤', '٢٢'],
    showLabels: true,
    showTrend: true,
  }),
});

export const f08 = spark({
  id: 'SPAR-A07-F08',
  title: 'Alternative calendars',
  expected:
    'Dates are written in the chosen calendar with era names; timestamps are unchanged.',
  controls: [
    choice('calendar', 'Calendar', 'japanese', [
      'gregory',
      'japanese',
      'islamic-umalqura',
      'buddhist',
      'persian',
    ]),
  ],
  from: (v) => ({
    calendar: v.calendar,
    data: times,
    xType: 'time',
    timeZone: 'UTC',
    locale: 'en',
    dateFormat: {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      era: 'short',
    },
  }),
  setup({ element, panel }) {
    mirror(
      [element],
      panel('First point'),
      () => `${element.getPointAt(0)!.label} (x=${element.getPointAt(0)!.x})`,
    );
  },
});

export const f09 = spark({
  id: 'SPAR-A07-F09',
  title: 'Compact, unit and currency display',
  expected:
    'End labels shorten and place unit or currency symbols as the locale does.',
  controls: [
    check('compact', 'Compact', true),
    choice('kind', 'Kind', 'currency', ['currency', 'unit', 'custom unit']),
    choice('locale', 'Locale', 'en-US', locales),
  ],
  from: (v) => ({
    data: [1_250_000, 2_400_000],
    showLabels: true,
    compact: v.compact,
    locale: v.locale,
    currency: v.kind === 'currency' ? 'USD' : '',
    unit:
      v.kind === 'unit'
        ? 'kilometer'
        : v.kind === 'custom unit'
          ? 'widgets'
          : '',
  }),
});

export const f10 = spark({
  id: 'SPAR-A07-F10',
  title: 'Mirrored tooltip and keys',
  expected:
    'In RTL the right arrow goes to the previous point and side tooltips swap sides.',
  controls: [
    choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']),
    choice('tooltipPlacement', 'Placement', 'end', ['start', 'end']),
  ],
  from: (v) => ({ dir: v.dir, tooltipPlacement: v.tooltipPlacement }),
  setup({ element, log }) {
    element.addEventListener('keydown', (e) =>
      log(`${e.key} -> point ${element.activeIndex + 1}`),
    );
    element.style.marginInline = '4rem';
  },
});

export const f11 = spark({
  id: 'SPAR-A07-F11',
  title: 'Text expansion in inline labels',
  expected: 'Longer translations truncate or wrap without covering the line.',
  controls: [
    choice('factor', 'Expansion', '2', ['1', '2', '4']),
    check('labelWrap', 'Wrap'),
  ],
  from: (v) => ({
    startLabel: 'Monthly revenue '.repeat(Number(v.factor)).trim(),
    labelWrap: v.labelWrap,
  }),
});

export const f12 = spark({
  id: 'SPAR-A07-F12',
  title: 'Direction-aware trend symbols',
  expected:
    'Symbols follow the set and mirror in RTL; screen readers always get words.',
  controls: [
    choice('symbolSet', 'Set', 'line', ['arrows', 'line', 'sign', 'custom']),
    choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']),
  ],
  from: (v) => ({
    dir: v.dir,
    showTrend: true,
    symbolSet: v.symbolSet === 'custom' ? 'arrows' : v.symbolSet,
    trendSymbols: v.symbolSet === 'custom' ? ['⬆', '⬇', '⬌'] : undefined,
  }),
});
