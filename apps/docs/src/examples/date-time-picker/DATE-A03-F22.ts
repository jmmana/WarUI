import {
  pickerExample,
  pressSegment,
  select,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F22',
  title: 'Min/max enforcement during typed entry',
  description: 'Typed and stepped values respect the configured range.',
  expectedBehavior:
    'ArrowUp stops at the maximum. An out-of-range typed date is clamped or marked invalid on commit, with war-range-violation.',
  controls: [select('outOfRange', 'outOfRange', 'clamp', ['clamp', 'invalid'])],
  api: [
    {
      kind: 'Property',
      name: 'min / max',
      type: 'Date',
      description: 'Bounds.',
    },
    {
      kind: 'Property',
      name: 'outOfRange',
      type: "'clamp' | 'invalid'",
      description: 'What happens to an out-of-range value.',
    },
    {
      kind: 'Event',
      name: 'war-range-violation',
      type: '{ attempted, bound, limit, policy }',
      description: 'A bound was hit.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['out-of-range', 'clamp'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    inputMode: 'segments',
    format: 'yyyy-MM-dd',
    outOfRange: v.outOfRange,
    min: new Date('2025-01-01T00:00:00Z'),
    max: new Date('2025-03-31T00:00:00Z'),
    defaultValue: new Date('2025-03-30T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('ArrowUp on day (twice)', () => {
      pressSegment(h.el, 'day', 'ArrowUp');
      pressSegment(h.el, 'day', 'ArrowUp');
    });
    h.button('Paste 2026-01-01', () => {
      h.el.pasteText('2026-01-01');
    });
  },
});
