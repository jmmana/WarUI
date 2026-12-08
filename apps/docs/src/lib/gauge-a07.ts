import { check, choice, gauge, watch, zones } from './gauge-example.js';

const dir = choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']);
const locale = (initial: string, options = ['en', 'es', 'de', 'ar']) =>
  choice('locale', 'Locale', initial, options);

export const f01 = gauge({
  id: 'GAUG-A07-F01',
  title: 'RTL detection and mirroring',
  expected: 'A linear gauge mirrors in RTL; radial only when asked.',
  controls: [
    dir,
    choice('type', 'Type', 'linear', ['linear', 'radial']),
    check('mirror', 'Mirror radial', true),
  ],
  from: (v) => ({ type: v.type, rtlMirrorRadial: v.mirror, value: 30 }),
  setup({ element, values }) {
    element.dir = String(values.dir);
    element.requestUpdate();
  },
});

export const f02 = gauge({
  id: 'GAUG-A07-F02',
  title: 'Locale-aware number formatting',
  expected: 'Decimal and grouping marks follow the locale.',
  props: { value: 1234567.8, max: 2e6 },
  controls: [locale('de')],
  from: (v) => ({ locale: v.locale }),
});

export const f03 = gauge({
  id: 'GAUG-A07-F03',
  title: 'Percent sign placement',
  expected: 'The sign and its spacing follow the locale.',
  props: { valueMode: 'percent' },
  controls: [locale('de', ['en', 'de', 'tr', 'ar'])],
  from: (v) => ({ locale: v.locale }),
});

export const f04 = gauge({
  id: 'GAUG-A07-F04',
  title: 'Numbering systems',
  expected: 'Readout and ticks use the chosen digits.',
  props: { majorTickInterval: 25, showTickLabels: true, size: 'lg' },
  controls: [choice('system', 'Digits', 'arab', ['latn', 'arab', 'deva'])],
  from: (v) => ({ numberingSystem: v.system }),
});

export const f05 = gauge({
  id: 'GAUG-A07-F05',
  title: 'Localized strings and i18n dictionary',
  expected: 'Empty text and spoken summary follow locale and overrides.',
  props: { value: null, label: '' },
  controls: [locale('es', ['en', 'es', 'ar']), check('own', 'Override', false)],
  from: (v) => ({
    locale: v.locale,
    messages: v.own ? { emptyText: 'Sensor sleeping' } : undefined,
  }),
  setup: (c) =>
    void watch(c, 'Summary', () => c.element.getAccessibleSummary()),
});

export const f06 = gauge({
  id: 'GAUG-A07-F06',
  title: 'Bidirectional isolation of units and labels',
  expected: 'Mixed units keep their order inside <bdi>.',
  props: { unit: 'km/h', label: 'السرعة' },
  controls: [check('isolate', 'Isolate', true)],
  from: (v) => ({ isolateBidi: v.isolate }),
  setup(c) {
    c.element.dir = 'rtl';
    watch(
      c,
      'Markup',
      () =>
        `<bdi> elements: ${c.element.shadowRoot!.querySelectorAll('bdi').length}`,
    );
  },
});

export const f07 = gauge({
  id: 'GAUG-A07-F07',
  title: 'Sweep direction independent of RTL',
  expected: 'The sweep follows sweepDirection even on an RTL page.',
  props: { value: 30 },
  controls: [
    dir,
    choice('sweep', 'Sweep', 'counterclockwise', [
      'clockwise',
      'counterclockwise',
    ]),
  ],
  from: (v) => ({ sweepDirection: v.sweep }),
  setup({ element, values }) {
    element.dir = String(values.dir);
    element.requestUpdate();
  },
});

export const f08 = gauge({
  id: 'GAUG-A07-F08',
  title: 'RTL legends and target pins',
  expected: 'Legend order and pin positions mirror with the bar.',
  props: {
    type: 'linear',
    ranges: zones,
    showLegend: true,
    markers: [{ value: 75, label: 'Target', shape: 'triangle' }],
    size: 'lg',
  },
  controls: [dir, choice('legend', 'Legend', 'top', ['top', 'bottom'])],
  from: (v) => ({ legendPosition: v.legend }),
  setup({ element, values }) {
    element.dir = String(values.dir);
    element.requestUpdate();
  },
});

export const f09 = gauge({
  id: 'GAUG-A07-F09',
  title: 'Compact notation and SI prefixes',
  expected: 'Big numbers shorten in the locale style or with k, M, G.',
  props: { value: 12_500_000, max: 2e7 },
  controls: [
    choice('mode', 'Mode', 'compact short', [
      'standard',
      'compact short',
      'compact long',
      'SI prefix',
    ]),
    locale('en'),
  ],
  from: (v) => ({
    locale: v.locale,
    notation: String(v.mode).startsWith('compact') ? 'compact' : 'standard',
    compactDisplay: String(v.mode).endsWith('long') ? 'long' : 'short',
    siPrefix: v.mode === 'SI prefix',
  }),
});

export const f10 = gauge({
  id: 'GAUG-A07-F10',
  title: 'Localized measurement units',
  expected: 'Intl writes the unit in the locale and length chosen.',
  controls: [
    choice('unit', 'Unit', 'kilometer-per-hour', [
      'kilometer-per-hour',
      'celsius',
      'megabyte',
    ]),
    choice('display', 'Display', 'long', ['short', 'narrow', 'long']),
    locale('es'),
  ],
  from: (v) => ({
    ecmaUnit: v.unit,
    unitDisplay: v.display,
    locale: v.locale,
  }),
});

export const f11 = gauge({
  id: 'GAUG-A07-F11',
  title: 'Runtime dir and lang changes',
  expected: 'Changing lang and dir updates the gauge and fires an event.',
  props: { value: null, type: 'linear' },
  controls: [check('empty', 'Empty', true)],
  from: (v) => ({ value: v.empty ? null : 30 }),
  setup(c) {
    const out = c.panel('war-locale-change');
    out.textContent = 'none yet';
    c.element.addEventListener('war-locale-change', (e) => {
      out.textContent = JSON.stringify((e as CustomEvent).detail);
    });
    c.button('Toggle Arabic RTL', () => {
      const rtl = c.element.dir !== 'rtl';
      c.element.dir = rtl ? 'rtl' : 'ltr';
      c.element.lang = rtl ? 'ar' : 'en';
    });
  },
});

export const f12 = gauge({
  id: 'GAUG-A07-F12',
  title: 'Cultural delta sign and colour conventions',
  expected: 'In east-asian style a rise is red and a fall green.',
  controls: [
    choice('convention', 'Convention', 'east-asian', ['western', 'east-asian']),
    choice('delta', 'Delta', '2.5', ['-2.5', '0', '2.5']),
    choice('sign', 'Sign', 'always', ['auto', 'always', 'exceptZero']),
  ],
  from: (v) => ({
    colorConvention: v.convention,
    delta: Number(v.delta),
    signDisplay: v.sign,
  }),
});
