import {
  check,
  choice,
  gauge,
  levels,
  setters,
  watch,
  zones,
} from './gauge-example.js';

export const f01 = gauge({
  id: 'GAUG-A03-F01',
  title: 'Number, percentage and currency formatting',
  expected: 'The readout follows Intl.NumberFormat options.',
  props: { value: 1234.5, max: 5000 },
  controls: [
    choice('mode', 'Format', 'currency', ['number', 'percent', 'currency']),
    choice('decimals', 'Decimals', '2', ['0', '2']),
  ],
  from: (v) => ({
    decimals: Number(v.decimals),
    valueMode: v.mode === 'percent' ? 'percent' : 'value',
    formatOptions:
      v.mode === 'currency'
        ? { style: 'currency', currency: 'USD' }
        : undefined,
  }),
});

export const f02 = gauge({
  id: 'GAUG-A03-F02',
  title: 'Prefix, suffix and unit hierarchy',
  expected: 'The unit is smaller and sits before, after or under the number.',
  controls: [
    choice('position', 'Position', 'suffix', ['suffix', 'prefix', 'below']),
    check('show', 'Show value', true),
  ],
  from: (v) => ({ unit: 'km/h', unitPosition: v.position, showValue: v.show }),
});

export const f03 = gauge({
  id: 'GAUG-A03-F03',
  title: 'Title and subtitle layout',
  expected: 'The captions sit inside the dial, above it or below it.',
  props: { label: 'Memory', sublabel: 'Last 5 minutes', variant: 'full' },
  controls: [
    choice('position', 'Position', 'top', ['inside', 'top', 'bottom']),
  ],
  from: (v) => ({ labelPosition: v.position }),
});

export const f04 = gauge({
  id: 'GAUG-A03-F04',
  title: 'Auto-scaling center typography',
  expected: 'Long numbers shrink to fit the hole, short ones grow.',
  props: { variant: 'full', max: 1e9, autoFitText: true },
  controls: [
    choice('value', 'Value', '123456789', ['7', '4200', '123456789']),
    choice('max', 'Max font', '40', ['24', '40']),
  ],
  from: (v) => ({
    value: Number(v.value),
    maxFontSize: Number(v.max),
    minFontSize: 10,
  }),
});

export const f05 = gauge({
  id: 'GAUG-A03-F05',
  title: 'Custom value formatter',
  expected: 'Your function writes the readout and the spoken value.',
  controls: [choice('kind', 'Formatter', 'time', ['time', 'grade'])],
  from: (v) => ({
    valueFormatter:
      v.kind === 'time'
        ? (n: number) => `${Math.floor(n / 60)}h ${Math.round(n % 60)}m`
        : (n: number) => (n > 80 ? 'A' : n > 60 ? 'B' : 'C'),
  }),
});

export const f06 = gauge({
  id: 'GAUG-A03-F06',
  title: 'Trend delta badge',
  expected: 'Green or red follows whether the change is good.',
  controls: [
    choice('delta', 'Delta', '4.2', ['-3.5', '0', '4.2']),
    choice('polarity', 'Polarity', 'positive-good', [
      'positive-good',
      'negative-good',
      'neutral',
    ]),
  ],
  from: (v) => ({
    delta: Number(v.delta),
    deltaPolarity: v.polarity,
    deltaFormat: { maximumFractionDigits: 1 },
  }),
});

export const f07 = gauge({
  id: 'GAUG-A03-F07',
  title: 'Range-driven status badge',
  expected: 'The badge names the zone of the value.',
  props: { showRangeBadge: true, ranges: zones },
  controls: [levels()],
  from: (v) => ({ value: Number(v.value) }),
});

export const f08 = gauge({
  id: 'GAUG-A03-F08',
  title: 'Min and max endpoint labels',
  expected: 'The ends show the bounds or your own text.',
  props: { showMinMaxLabels: true },
  controls: [check('custom', 'Custom text', false)],
  from: (v) => ({
    minLabel: v.custom ? 'Empty' : '',
    maxLabel: v.custom ? 'Full' : '',
  }),
});

export const f09 = gauge({
  id: 'GAUG-A03-F09',
  title: 'Custom readout template and slot',
  expected: 'A render function or a slot replaces the readout.',
  controls: [choice('mode', 'Mode', 'function', ['function', 'slot'])],
  setup({ element, values, doc }) {
    if (values.mode === 'function')
      element.valueTemplate = (value) => `${Math.round(value)} pts`;
    else {
      const span = doc.createElement('em');
      span.slot = 'value';
      span.textContent = 'Slotted readout';
      element.append(span);
    }
  },
});

export const f10 = gauge({
  id: 'GAUG-A03-F10',
  title: 'Overflow and underflow indicators',
  expected: 'Outside the domain a "!" marks the end and an event fires.',
  props: { showOverflowIndicator: true, value: 50 },
  controls: [check('clamp', 'Clamp readout', false)],
  from: (v) => ({ clamp: v.clamp }),
  setup: (c) => setters(c, 130, -20, 50),
});

export const f11 = gauge({
  id: 'GAUG-A03-F11',
  title: 'Loading, empty and error states',
  expected: 'The dial shows a spinner, an empty text or the error.',
  controls: [
    choice('state', 'State', 'loading', ['ready', 'loading', 'empty', 'error']),
  ],
  from: (v) => ({
    loading: v.state === 'loading',
    value: v.state === 'empty' ? null : 68,
    emptyText: 'Sensor offline',
    error: v.state === 'error' ? 'Read failed' : '',
  }),
  setup: (c) =>
    void watch(
      c,
      'State',
      () => `data-war-state=${c.element.getAttribute('data-war-state')}`,
    ),
});

export const f12 = gauge({
  id: 'GAUG-A03-F12',
  title: 'Hover and focus tooltip',
  expected: 'Hover or focus shows the tooltip at the chosen side.',
  props: { showTooltip: true, interactive: true },
  controls: [
    choice('placement', 'Placement', 'top', ['top', 'bottom']),
    check('custom', 'Custom text', true),
  ],
  from: (v) => ({
    tooltipPlacement: v.placement,
    tooltipFormatter: v.custom
      ? (value: number) => `${100 - value} left`
      : undefined,
  }),
  setup(c) {
    c.button('Focus gauge', () =>
      c.element
        .shadowRoot!.querySelector<HTMLElement>('[part~="base"]')!
        .focus(),
    );
  },
});
