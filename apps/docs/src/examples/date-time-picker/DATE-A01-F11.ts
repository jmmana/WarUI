import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F11',
  title: 'Precision normalization (minute/second/ms)',
  description:
    'Values are cut or rounded to a precision and step before they are emitted.',
  expectedBehavior:
    'The emitted value never has units finer than the precision. Round mode rounds half up at the step boundary (10:07:30 with a 15-minute step becomes 10:15). A received controlled value is not re-emitted unless normalize-on-receive is on, which emits one normalization change.',
  controls: [
    select('precision', 'precision', 'minute', [
      'minute',
      'second',
      'millisecond',
    ]),
    select('precisionMode', 'precisionMode', 'round', ['truncate', 'round']),
    {
      name: 'minuteStep',
      label: 'minuteStep',
      type: 'number',
      default: 15,
      min: 1,
      max: 60,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'precision',
      type: "'day' | 'minute' | 'second' | 'millisecond'",
      description: 'Finest unit kept.',
    },
    {
      kind: 'Property',
      name: 'precisionMode',
      type: "'truncate' | 'round'",
      description: 'How finer units are removed.',
    },
    {
      kind: 'Property',
      name: 'minuteStep',
      type: 'number',
      description: 'Minute step.',
    },
    {
      kind: 'Property',
      name: 'normalizeOnReceive',
      type: 'boolean',
      description: 'Emit one change when a received value is normalized.',
    },
  ],
  attributes: [
    ['precision', 'minute'],
    ['precision-mode', 'round'],
    ['minute-step', '15'],
  ],
  props: (v) => ({
    valueType: 'iso',
    isoPrecision: 'millisecond',
    precision: v.precision,
    precisionMode: v.precisionMode,
    minuteStep: Number(v.minuteStep),
  }),
  setup(h) {
    h.button(
      'Set 10:07:30.500',
      () => void h.el.setValue('2024-03-15T10:07:30.500Z'),
    );
    h.button(
      'Set 10:07:29.999',
      () => void h.el.setValue('2024-03-15T10:07:29.999Z'),
    );
  },
});
