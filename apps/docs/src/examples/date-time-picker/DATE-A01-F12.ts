import { pickerExample, select, text } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F12',
  title: 'Min/max normalization policy (clamp vs reject)',
  description:
    'Out-of-range values are clamped to the bound or rejected, and a range-violation event reports what happened.',
  expectedBehavior:
    'Clamp moves a committed value to the nearest bound and emits one change; reject keeps the old value, marks the input invalid and keeps the text. range-violation carries the attempted value and the violated bound. A min later than max logs a development error and the constraints are ignored.',
  controls: [
    select('outOfRange', 'outOfRange', 'clamp', ['clamp', 'reject']),
    text('min', 'min', '2024-01-01T00:00:00.000Z'),
    text('max', 'max', '2024-12-31T23:59:59.000Z'),
  ],
  api: [
    {
      kind: 'Property',
      name: 'min / max',
      type: 'unknown',
      description: 'Bounds in the value type.',
    },
    {
      kind: 'Property',
      name: 'outOfRange',
      type: "'clamp' | 'reject'",
      description: 'Policy for values outside the bounds.',
    },
    {
      kind: 'Event',
      name: 'war-range-violation',
      type: 'CustomEvent<{ attempted, bound, limit, policy }>',
      description: 'A value broke a bound.',
    },
  ],
  attributes: [
    ['value-type', 'iso'],
    ['min', '2024-01-01T00:00:00.000Z'],
    ['max', '2024-12-31T23:59:59.000Z'],
    ['out-of-range', 'clamp'],
  ],
  props: (v) => ({
    valueType: 'iso',
    min: String(v.min),
    max: String(v.max),
    outOfRange: v.outOfRange,
    defaultValue: '2024-06-01T00:00:00.000Z',
  }),
  setup(h) {
    h.button('Type 2025-03-01 12:00 (after max)', () => {
      const input = h.el.shadowRoot?.querySelector('input');
      if (!input) return;
      input.value = '2025-03-01 12:00';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    h.button('Type 2023-03-01 12:00 (before min)', () => {
      const input = h.el.shadowRoot?.querySelector('input');
      if (!input) return;
      input.value = '2023-03-01 12:00';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  },
});
